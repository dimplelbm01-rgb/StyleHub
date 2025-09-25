import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Search,
  Package,
  ShoppingBag,
  User,
  FolderTree,
  Loader2,
  X,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface SearchResult {
  id: number;
  name: string;
  type: "product" | "order" | "user" | "category";
  url: string;
  // Product specific
  price?: number;
  image?: string;
  // Order specific
  total?: number;
  status?: string;
  createdAt?: string;
  // User specific
  email?: string;
  role?: string;
  username?: string;
  // Category specific
  slug?: string;
  level?: number;
}

interface GlobalSearchProps {
  className?: string;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ className }) => {
  const [, navigate] = useLocation();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Search results query
  const { data: searchData, isLoading } = useQuery({
    queryKey: ["/api/admin/global-search", debouncedQuery],
    queryFn: async () => {
      const response = await fetch(
        `/api/admin/global-search?q=${encodeURIComponent(debouncedQuery)}`,
        {
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        },
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Unauthorized");
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    },
    enabled: debouncedQuery.length >= 2,
  });

  const results: SearchResult[] = searchData?.results || [];

  const handleResultClick = (result: SearchResult) => {
    navigate(result.url);
    setQuery("");
    setIsOpen(false);
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case "product":
        return <Package className="h-4 w-4" />;
      case "order":
        return <ShoppingBag className="h-4 w-4" />;
      case "user":
        return <User className="h-4 w-4" />;
      case "category":
        return <FolderTree className="h-4 w-4" />;
      default:
        return <Search className="h-4 w-4" />;
    }
  };

  const formatResultTitle = (result: SearchResult) => {
    switch (result.type) {
      case "product":
        return result.name;
      case "order":
        return `Order #${result.id}`;
      case "user":
        return result.username || result.name;
      case "category":
        return result.name;
      default:
        return result.name;
    }
  };

  const formatResultSubtitle = (result: SearchResult) => {
    switch (result.type) {
      case "product":
        return result.price ? formatPrice(result.price) : "";
      case "order":
        return `${result.status} • ${result.total ? formatPrice(result.total) : ""}`;
      case "user":
        return `${result.email} • ${result.role}`;
      case "category":
        return `Level ${result.level} Category`;
      default:
        return "";
    }
  };

  // Keyboard shortcut to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className={className}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <div className="relative w-[400px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4 " />
            <Input
              ref={inputRef}
              type="text"
              placeholder="Search everything..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsOpen(true)}
              className="pl-10 pr-4 max-w-full  bg-muted/50 border-0 focus-visible:ring-1 border"
            />
            {query && (
              <Button
                variant="secondary"
                size="sm"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                onClick={() => {
                  setQuery("");
                  setIsOpen(false);
                }}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
        </PopoverTrigger>
        <PopoverContent
          className="w-[600px] p-0"
          align="start"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Type to search..."
              value={query}
              onValueChange={setQuery}
              className="border-0"
            />
            <CommandList className="max-h-[300px]">
              {isLoading && (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="ml-2 text-sm text-muted-foreground">
                    Searching...
                  </span>
                </div>
              )}

              {!isLoading &&
                debouncedQuery.length >= 2 &&
                results.length === 0 && (
                  <CommandEmpty>No results found.</CommandEmpty>
                )}

              {!isLoading && results.length > 0 && (
                <CommandGroup>
                  {results.map((result) => (
                    <CommandItem
                      key={`${result.type}-${result.id}`}
                      onSelect={() => handleResultClick(result)}
                      className="flex items-center gap-3 p-3 cursor-pointer"
                    >
                      <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted">
                        {getResultIcon(result.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm truncate">
                            {formatResultTitle(result)}
                          </p>
                          <Badge variant="secondary" className="text-xs">
                            {result.type}
                          </Badge>
                        </div>
                        {formatResultSubtitle(result) && (
                          <p className="text-xs text-muted-foreground truncate">
                            {formatResultSubtitle(result)}
                          </p>
                        )}
                      </div>
                      {result.type === "product" && result.image && (
                        <div className="w-8 h-8 rounded overflow-hidden bg-muted flex-shrink-0">
                          <img
                            src={result.image}
                            alt={result.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}

              {debouncedQuery.length < 2 && (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  Type at least 2 characters to search
                </div>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};
