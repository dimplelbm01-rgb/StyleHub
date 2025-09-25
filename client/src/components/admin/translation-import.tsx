import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type TranslationImportProps = {
  languageId: number;
  onClose: () => void;
};

export const TranslationImport = ({ languageId, onClose }: TranslationImportProps) => {
  const [jsonInput, setJsonInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const importTranslationsMutation = useMutation({
    mutationFn: (data: any[]) =>
      apiRequest("POST", `/api/admin/languages/${languageId}/import`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/languages/${languageId}/translations`] });
      toast({
        title: "Translations imported",
        description: "The translations have been imported successfully.",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to import translations",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    try {
      setError(null);
      const parsedData = JSON.parse(jsonInput);
      
      if (!Array.isArray(parsedData)) {
        setError("The JSON must be an array of translation objects.");
        return;
      }
      
      // Validate each item in the array
      for (const item of parsedData) {
        if (!item.key || !item.value || !item.namespace) {
          setError("Each translation must have 'key', 'value', and 'namespace' properties.");
          return;
        }
      }
      
      importTranslationsMutation.mutate(parsedData);
    } catch (err) {
      setError("Invalid JSON format. Please check your input.");
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Import Translations</DialogTitle>
          <DialogDescription>
            Paste a JSON array of translations to import. Each translation should have a key, value, and namespace.
          </DialogDescription>
        </DialogHeader>
        
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        <div className="space-y-4">
          <Textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='[
  {
    "key": "common.welcome",
    "value": "Welcome to our store",
    "namespace": "common"
  },
  {
    "key": "product.details",
    "value": "Product Details",
    "namespace": "product"
  }
]'
            className="h-72 font-mono text-sm"
          />
          
          <div className="text-sm text-muted-foreground">
            <p>Example format:</p>
            <pre className="bg-secondary p-2 rounded-md overflow-auto text-xs">
{
`[
  {
    "key": "common.welcome",
    "value": "Welcome to our store",
    "namespace": "common"
  },
  {
    "key": "product.details",
    "value": "Product Details",
    "namespace": "product"
  }
]`
}
            </pre>
          </div>
        </div>
        
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={importTranslationsMutation.isPending}
          >
            {importTranslationsMutation.isPending ? "Importing..." : "Import Translations"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
