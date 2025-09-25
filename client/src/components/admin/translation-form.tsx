import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// Define TypeScript types
export type Translation = {
  id: number;
  languageId: number;
  key: string;
  value: string;
  namespace: string;
  createdAt: string;
  updatedAt: string;
};

// Form schema using zod
const translationFormSchema = z.object({
  key: z.string().min(1, { message: "Translation key is required" }),
  value: z.string().min(1, { message: "Translation value is required" }),
  namespace: z.string().min(1, { message: "Namespace is required" }),
});

type TranslationFormValues = z.infer<typeof translationFormSchema>;

type TranslationFormProps = {
  translation?: Translation | null;
  languageId: number;
  onClose: () => void;
};

export const TranslationForm = ({ translation, languageId, onClose }: TranslationFormProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!translation;

  const form = useForm<TranslationFormValues>({
    resolver: zodResolver(translationFormSchema),
    defaultValues: {
      key: translation?.key || "",
      value: translation?.value || "",
      namespace: translation?.namespace || "common",
    },
  });

  const addTranslationMutation = useMutation({
    mutationFn: (data: TranslationFormValues) =>
      apiRequest("POST", `/api/admin/languages/${languageId}/translations`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/languages/${languageId}/translations`] });
      toast({
        title: "Translation added",
        description: "The translation has been added successfully.",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add translation",
        variant: "destructive",
      });
    },
  });

  const updateTranslationMutation = useMutation({
    mutationFn: (data: TranslationFormValues) =>
      apiRequest("PUT", `/api/admin/translations/${translation?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/languages/${languageId}/translations`] });
      toast({
        title: "Translation updated",
        description: "The translation has been updated successfully.",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update translation",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TranslationFormValues) => {
    if (isEditing && translation) {
      updateTranslationMutation.mutate(data);
    } else {
      addTranslationMutation.mutate(data);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Translation" : "Add Translation"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the translation value."
              : "Add a new translation key and value."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="key"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Translation Key</FormLabel>
                  <FormControl>
                    <Input placeholder="common.welcome" {...field} />
                  </FormControl>
                  <FormDescription>
                    The unique identifier for this translation (e.g., common.welcome).
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Translation Value</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Welcome to our store" {...field} />
                  </FormControl>
                  <FormDescription>
                    The translated text for this key.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="namespace"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Namespace</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a namespace" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="common">Common</SelectItem>
                      <SelectItem value="product">Product</SelectItem>
                      <SelectItem value="checkout">Checkout</SelectItem>
                      <SelectItem value="account">Account</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    The namespace groups related translations (e.g., common, product, checkout).
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  addTranslationMutation.isPending || updateTranslationMutation.isPending
                }
              >
                {addTranslationMutation.isPending || updateTranslationMutation.isPending
                  ? "Saving..."
                  : isEditing
                  ? "Update Translation"
                  : "Add Translation"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
