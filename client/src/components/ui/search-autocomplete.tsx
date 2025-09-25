import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X, Clock, Trash2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";

interface SearchSuggestion {
  type: 'product' | 'category';
  value: string;
  label: string;
  id: number;
}

interface RecentSearch {
  query: string;
  timestamp: number;
}

interface SearchAutocompleteProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  className?: string;
  initialValue?: string;
}

export function SearchAutocomplete({ 
  onSearch, 
  placeholder = "Search products...", 
  className = "",
  initialValue = ""
}: SearchAutocompleteProps) {
  const [query, setQuery] = useState(initialValue);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("recentSearches");
    if (stored) {
      try {
        const parsed: RecentSearch[] = JSON.parse(stored);
        // Keep only recent searches from last 30 days and limit to 10
        const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
        const filtered = parsed
          .filter(search => search.timestamp > thirtyDaysAgo)
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 10);
        setRecentSearches(filtered);
      } catch (error) {
        console.error("Error parsing recent searches:", error);
      }
    }
  }, []);

  // Fetch autocomplete suggestions
  const { data: suggestions = [], isLoading } = useQuery<SearchSuggestion[]>({
    queryKey: ["/api/search/autocomplete", query],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: query.length >= 2,
    staleTime: 300000, // 5 minutes
  });

  // Handle click outside to close suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Show suggestions when query changes or when focused with recent searches
  useEffect(() => {
    if (query.length >= 2 && suggestions.length > 0) {
      setIsOpen(true);
      setSelectedIndex(-1);
    } else if (query.length === 0 && recentSearches.length > 0) {
      // Show recent searches when input is empty but focused
      setIsOpen(false); // Will be opened on focus
      setSelectedIndex(-1);
    } else {
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  }, [query, suggestions, recentSearches]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  // Save search to recent searches
  const saveRecentSearch = (searchQuery: string) => {
    if (searchQuery.trim().length === 0) return;

    const newSearch: RecentSearch = {
      query: searchQuery.trim(),
      timestamp: Date.now()
    };

    const updatedRecents = [
      newSearch,
      ...recentSearches.filter(search => search.query !== searchQuery.trim())
    ].slice(0, 10); // Keep only 10 most recent

    setRecentSearches(updatedRecents);
    localStorage.setItem("recentSearches", JSON.stringify(updatedRecents));
  };

  // Remove a recent search
  const removeRecentSearch = (queryToRemove: string) => {
    const updated = recentSearches.filter(search => search.query !== queryToRemove);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  };

  // Clear all recent searches
  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem("recentSearches");
  };

  // Get total suggestions count (API suggestions + recent searches when appropriate)
  const getTotalSuggestions = () => {
    if (query.length >= 2) {
      return suggestions.length;
    } else if (query.length === 0) {
      return recentSearches.length;
    }
    return 0;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const totalSuggestions = getTotalSuggestions();
    
    if (!isOpen || totalSuggestions === 0) {
      if (e.key === "Enter") {
        handleSearch();
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < totalSuggestions - 1 ? prev + 1 : 0
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : totalSuggestions - 1
        );
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < totalSuggestions) {
          if (query.length >= 2) {
            // API suggestions
            handleSuggestionSelect(suggestions[selectedIndex]);
          } else if (query.length === 0) {
            // Recent searches
            handleRecentSearchSelect(recentSearches[selectedIndex].query);
          }
        } else {
          handleSearch();
        }
        break;
      case "Escape":
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  const handleSuggestionSelect = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.value);
    setIsOpen(false);
    setSelectedIndex(-1);
    saveRecentSearch(suggestion.value);
    onSearch(suggestion.value);
  };

  const handleRecentSearchSelect = (searchQuery: string) => {
    setQuery(searchQuery);
    setIsOpen(false);
    setSelectedIndex(-1);
    saveRecentSearch(searchQuery);
    onSearch(searchQuery);
  };

  const handleSearch = () => {
    if (query.trim()) {
      setIsOpen(false);
      setSelectedIndex(-1);
      saveRecentSearch(query.trim());
      onSearch(query.trim());
    }
  };

  const clearSearch = () => {
    setQuery("");
    setIsOpen(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative">
        <Input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.length >= 2 && suggestions.length > 0) {
              setIsOpen(true);
            } else if (query.length === 0 && recentSearches.length > 0) {
              setIsOpen(true);
            }
          }}
          className="pr-20"
        />
        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={clearSearch}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={handleSearch}
            disabled={!query.trim()}
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Autocomplete dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-background border rounded-md shadow-lg max-h-64 overflow-y-auto">
          {/* Loading state for API suggestions */}
          {isLoading && query.length >= 2 && (
            <div className="px-4 py-2 text-sm text-muted-foreground">
              Searching...
            </div>
          )}
          
          {/* Recent searches (when input is empty) */}
          {query.length === 0 && recentSearches.length > 0 && (
            <>
              <div className="px-4 py-2 text-xs font-medium text-muted-foreground border-b flex items-center justify-between">
                <span>Recent searches</span>
                <button
                  onClick={clearRecentSearches}
                  className="text-xs hover:text-foreground transition-colors"
                  title="Clear all recent searches"
                >
                  Clear all
                </button>
              </div>
              {recentSearches.map((recentSearch, index) => (
                <div
                  key={`recent-${recentSearch.query}-${recentSearch.timestamp}`}
                  className={`flex items-center justify-between group hover:bg-accent hover:text-accent-foreground transition-colors ${
                    index === selectedIndex ? 'bg-accent text-accent-foreground' : ''
                  }`}
                >
                  <button
                    className="flex-1 px-4 py-2 text-left text-sm"
                    onClick={() => handleRecentSearchSelect(recentSearch.query)}
                    onMouseEnter={() => setSelectedIndex(index)}
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span>{recentSearch.query}</span>
                    </div>
                  </button>
                  <button
                    className="px-2 py-2 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeRecentSearch(recentSearch.query);
                    }}
                    title="Remove from recent searches"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </>
          )}
          
          {/* API suggestions (when typing) */}
          {query.length >= 2 && suggestions.length > 0 && (
            <>
              {suggestions.map((suggestion, index) => (
                <button
                  key={`${suggestion.type}-${suggestion.id}`}
                  className={`w-full px-4 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground transition-colors ${
                    index === selectedIndex ? 'bg-accent text-accent-foreground' : ''
                  }`}
                  onClick={() => handleSuggestionSelect(suggestion)}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <div className="flex items-center gap-2">
                    <Search className="h-3 w-3 text-muted-foreground" />
                    <span>{suggestion.label}</span>
                  </div>
                </button>
              ))}
            </>
          )}
          
          {/* No results state */}
          {query.length >= 2 && !isLoading && suggestions.length === 0 && (
            <div className="px-4 py-2 text-sm text-muted-foreground">
              No suggestions found
            </div>
          )}
        </div>
      )}
    </div>
  );
}