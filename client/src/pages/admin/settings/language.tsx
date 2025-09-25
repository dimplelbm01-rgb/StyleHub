import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, CheckCircle2, MessageSquare, Plus, RefreshCw, Trash2, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { LanguageForm, Language } from "@/components/admin/language-form";
import { Translation, TranslationForm } from "@/components/admin/translation-form";
import { TranslationImport } from "@/components/admin/translation-import";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const LanguageSettings = () => {
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showTranslationForm, setShowTranslationForm] = useState(false);
  const [showImportForm, setShowImportForm] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState<Language | null>(null);
  const [currentTranslation, setCurrentTranslation] = useState<Translation | null>(null);
  const [selectedLanguageId, setSelectedLanguageId] = useState<number | null>(null);
  const [selectedNamespace, setSelectedNamespace] = useState<string>("common");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTranslationDialogOpen, setDeleteTranslationDialogOpen] = useState(false);

  // Fetch languages
  const {
    data: languages = [],
    isLoading: isLoadingLanguages,
    error: languagesError,
  } = useQuery<Language[]>({
    queryKey: ["/api/admin/languages"],
    staleTime: 60 * 1000,
  });

  // Fetch translations for selected language
  const {
    data: translations = [],
    isLoading: isLoadingTranslations,
    error: translationsError,
  } = useQuery<Translation[]>({
    queryKey: [`/api/languages/${selectedLanguageId}/translations`, { namespace: selectedNamespace }],
    staleTime: 60 * 1000,
    enabled: !!selectedLanguageId,
  });

  // Set language as default
  const setDefaultMutation = useMutation({
    mutationFn: (id: number) =>
      apiRequest("POST", `/api/admin/languages/${id}/set-default`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/languages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/languages"] });
      toast({
        title: "Default language updated",
        description: "The language has been set as default.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to set default language",
        variant: "destructive",
      });
    },
  });

  // Toggle language active status
  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      apiRequest("PUT", `/api/admin/languages/${id}`, {
        isActive,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/languages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/languages"] });
      toast({
        title: "Language status updated",
        description: "The language status has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update language status",
        variant: "destructive",
      });
    },
  });

  // Delete language
  const deleteLanguageMutation = useMutation({
    mutationFn: (id: number) =>
      apiRequest("DELETE", `/api/admin/languages/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/languages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/languages"] });
      toast({
        title: "Language deleted",
        description: "The language has been deleted.",
      });
      setDeleteDialogOpen(false);
      
      // If the deleted language was selected, reset selection
      if (currentLanguage && currentLanguage.id === selectedLanguageId) {
        setSelectedLanguageId(null);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete language",
        variant: "destructive",
      });
    },
  });

  // Delete translation
  const deleteTranslationMutation = useMutation({
    mutationFn: (id: number) =>
      apiRequest("DELETE", `/api/admin/translations/${id}`),
    onSuccess: () => {
      if (selectedLanguageId) {
        queryClient.invalidateQueries({ 
          queryKey: [`/api/languages/${selectedLanguageId}/translations`] 
        });
      }
      toast({
        title: "Translation deleted",
        description: "The translation has been deleted.",
      });
      setDeleteTranslationDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete translation",
        variant: "destructive",
      });
    },
  });

  const handleAddLanguage = () => {
    setCurrentLanguage(null);
    setShowAddForm(true);
  };

  const handleEditLanguage = (language: Language) => {
    setCurrentLanguage(language);
    setShowAddForm(true);
  };

  const handleDeleteLanguage = (language: Language) => {
    setCurrentLanguage(language);
    setDeleteDialogOpen(true);
  };

  const handleAddTranslation = () => {
    setCurrentTranslation(null);
    setShowTranslationForm(true);
  };

  const handleEditTranslation = (translation: Translation) => {
    setCurrentTranslation(translation);
    setShowTranslationForm(true);
  };

  const handleDeleteTranslation = (translation: Translation) => {
    setCurrentTranslation(translation);
    setDeleteTranslationDialogOpen(true);
  };

  const handleImportTranslations = () => {
    setShowImportForm(true);
  };

  const handleLanguageSelect = (languageId: number) => {
    setSelectedLanguageId(languageId);
  };

  const handleNamespaceChange = (namespace: string) => {
    setSelectedNamespace(namespace);
  };

  if (isLoadingLanguages) {
    return (
      <div className="flex justify-center items-center h-96">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (languagesError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load languages. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Language Settings</h1>
          <p className="text-muted-foreground mt-2">
            Configure and manage languages and translations for your store
          </p>
        </div>
        <Button onClick={handleAddLanguage}>
          <Plus className="mr-2 h-4 w-4" /> Add Language
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Language List */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Languages</CardTitle>
              <CardDescription>
                Select a language to manage its translations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {languages.length === 0 ? (
                <div className="text-center py-10">
                  <MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium">No languages configured</h3>
                  <p className="text-muted-foreground mt-2 mb-4">
                    Add a language to start managing translations
                  </p>
                  <Button onClick={handleAddLanguage}>
                    <Plus className="mr-2 h-4 w-4" /> Add Language
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {languages.map((language) => (
                    <div 
                      key={language.id} 
                      className={`p-3 border rounded-md ${selectedLanguageId === language.id ? 'border-primary bg-primary/5' : ''} cursor-pointer hover:bg-accent transition-colors`}
                      onClick={() => handleLanguageSelect(language.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-center">
                          <div className="font-medium">{language.name}</div>
                          <div className="text-xs text-muted-foreground ml-2">
                            ({language.code})
                          </div>
                          {language.isDefault && (
                            <Badge variant="secondary" className="ml-2">
                              Default
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center space-x-1">
                          <Switch
                            id={`active-${language.id}`}
                            checked={language.isActive}
                            onCheckedChange={(checked) => {
                              // Prevent the click from selecting the language
                              event?.stopPropagation();
                              toggleActiveMutation.mutate({ id: language.id, isActive: checked });
                            }}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <Label 
                            htmlFor={`active-${language.id}`} 
                            className="ml-2 text-xs"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {language.isActive ? "Active" : "Inactive"}
                          </Label>
                        </div>
                      </div>
                      <div className="flex mt-2 space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditLanguage(language);
                          }}
                        >
                          Edit
                        </Button>
                        {!language.isDefault && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDefaultMutation.mutate(language.id);
                            }}
                          >
                            Set as Default
                          </Button>
                        )}
                        {!language.isDefault && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteLanguage(language);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Translations */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Translations</CardTitle>
                  <CardDescription>
                    {selectedLanguageId 
                      ? `Manage translations for ${languages.find(l => l.id === selectedLanguageId)?.name || ''}` 
                      : 'Select a language to manage translations'}
                  </CardDescription>

                  
                </div>

                
                {selectedLanguageId && (
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleImportTranslations}
                    >
                      <Upload className="mr-2 h-4 w-4" /> Import
                    </Button>
                    <Button 
                      size="sm"
                      onClick={handleAddTranslation}
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add Translation
                    </Button>
                  </div>
                )}
                
              </div>

              
              {selectedLanguageId && (
                <div className="flex mt-4">
                  <TabsList>
                    <TabsTrigger 
                      value="common" 
                      onClick={() => handleNamespaceChange("common")}
                      className={selectedNamespace === "common" ? "bg-primary                         text-primary-foreground" : ""}
                    >
                      Common
                    </TabsTrigger>

                    
                    <TabsTrigger 
                      value="product" 
                      onClick={() => handleNamespaceChange("product")}
                      className={selectedNamespace === "product" ? "bg-                              primary text-primary-foreground" : ""}
                    >
                      Product
                    </TabsTrigger>

                    
                    <TabsTrigger 
                      value="checkout" 
                      onClick={() => handleNamespaceChange("checkout")}
                      className={selectedNamespace === "checkout" ? "bg-                                primary text-primary-foreground" : ""}
                    >
                      Checkout
                    </TabsTrigger>
                    
                    <TabsTrigger 
                      value="account" 
                      onClick={() => handleNamespaceChange("account")}
                      className={selectedNamespace === "account" ? "bg-                              primary text-primary-foreground" : ""}
                    >
                      Account
                    </TabsTrigger>
                    
                    <TabsTrigger 
                      value="admin" 
                      onClick={() => handleNamespaceChange("admin")}
                      className={selectedNamespace === "admin" ? "bg-primary                           text-primary-foreground" : ""}
                    >
                      Admin
                    </TabsTrigger>
                    
                  </TabsList>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {!selectedLanguageId ? (
                <div className="text-center py-10">
                  <MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium">No language selected</h3>
                  <p className="text-muted-foreground mt-2">
                    Select a language from the left to manage its translations
                  </p>
                </div>
              ) : isLoadingTranslations ? (
                <div className="flex justify-center items-center h-64">
                  <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : translationsError ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>
                    Failed to load translations. Please try again later.
                  </AlertDescription>
                </Alert>
              ) : translations.length === 0 ? (
                <div className="text-center py-10">
                  <MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium">No translations found</h3>
                  <p className="text-muted-foreground mt-2 mb-4">
                    Add translations for this language and namespace
                  </p>
                  <div className="flex space-x-4 justify-center">
                    <Button onClick={handleAddTranslation}>
                      <Plus className="mr-2 h-4 w-4" /> Add Translation
                    </Button>
                    <Button variant="outline" onClick={handleImportTranslations}>
                      <Upload className="mr-2 h-4 w-4" /> Import Translations
                    </Button>
                  </div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Key</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead className="w-24">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {translations.map((translation) => (
                      <TableRow key={translation.id}>
                        <TableCell className="font-mono text-sm">
                          {translation.key}
                        </TableCell>
                        <TableCell className="break-words max-w-xs">
                          {translation.value}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditTranslation(translation)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDeleteTranslation(translation)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {showAddForm && (
        <LanguageForm
          language={currentLanguage}
          onClose={() => setShowAddForm(false)}
        />
      )}

      {showTranslationForm && selectedLanguageId && (
        <TranslationForm
          translation={currentTranslation}
          languageId={selectedLanguageId}
          onClose={() => setShowTranslationForm(false)}
        />
      )}

      {showImportForm && selectedLanguageId && (
        <TranslationImport
          languageId={selectedLanguageId}
          onClose={() => setShowImportForm(false)}
        />
      )}

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Language</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the {currentLanguage?.name} language? This action cannot be undone and will remove all translations associated with this language.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => currentLanguage && deleteLanguageMutation.mutate(currentLanguage.id)}
              disabled={deleteLanguageMutation.isPending}
            >
              {deleteLanguageMutation.isPending ? "Deleting..." : "Delete Language"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteTranslationDialogOpen} onOpenChange={setDeleteTranslationDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Translation</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this translation? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTranslationDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => currentTranslation && deleteTranslationMutation.mutate(currentTranslation.id)}
              disabled={deleteTranslationMutation.isPending}
            >
              {deleteTranslationMutation.isPending ? "Deleting..." : "Delete Translation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LanguageSettings;
