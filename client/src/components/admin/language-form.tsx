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
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// Define TypeScript types for language
export type Language = {
  id: number;
  name: string;
  code: string;
  isActive: boolean;
  isDefault: boolean;
  direction: string;
  createdAt: string;
  updatedAt: string;
};

// Form schema using zod
const languageFormSchema = z.object({
  name: z.string().min(2, { message: "Language name is required" }),
  code: z.string().min(2, { message: "Language code is required" }),
  isActive: z.boolean().default(true),
  direction: z.enum(["ltr", "rtl"]).default("ltr"),
});

type LanguageFormValues = z.infer<typeof languageFormSchema>;

type LanguageFormProps = {
  language?: Language | null;
  onClose: () => void;
};

export const LanguageForm = ({ language, onClose }: LanguageFormProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!language;

  const form = useForm<LanguageFormValues>({
    resolver: zodResolver(languageFormSchema),
    defaultValues: {
      name: language?.name || "",
      code: language?.code || "",
      isActive: language?.isActive ?? true,
      direction: (language?.direction as "ltr" | "rtl") || "ltr",
    },
  });

  const addLanguageMutation = useMutation({
    mutationFn: (data: LanguageFormValues) =>
      apiRequest("POST", "/api/admin/languages", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/languages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/languages"] });
      toast({
        title: "Language added",
        description: "The language has been added successfully.",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add language",
        variant: "destructive",
      });
    },
  });

  const updateLanguageMutation = useMutation({
    mutationFn: (data: LanguageFormValues) =>
      apiRequest("PUT", `/api/admin/languages/${language?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/languages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/languages"] });
      toast({
        title: "Language updated",
        description: "The language has been updated successfully.",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update language",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LanguageFormValues) => {
    if (isEditing) {
      updateLanguageMutation.mutate(data);
    } else {
      addLanguageMutation.mutate(data);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Language" : "Add Language"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the language settings."
              : "Add a new language to your store."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Language Name</FormLabel>
                  <FormControl>
                    <Input placeholder="English" {...field} />
                  </FormControl>
                  <FormDescription>
                    The full name of the language as displayed to users.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Language Code</FormLabel>
                  <FormControl>
                    <Input placeholder="en" {...field} />
                  </FormControl>
                  <FormDescription>
                    The ISO language code (e.g., en, fr, es, ja).
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="direction"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Text Direction</FormLabel>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="ltr"
                        checked={field.value === "ltr"}
                        onChange={() => field.onChange("ltr")}
                      />
                      <Label htmlFor="ltr">Left to Right (LTR)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="rtl"
                        checked={field.value === "rtl"}
                        onChange={() => field.onChange("rtl")}
                      />
                      <Label htmlFor="rtl">Right to Left (RTL)</Label>
                    </div>
                  </div>
                  <FormDescription>
                    Choose the text direction for this language.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      Active
                    </FormLabel>
                    <FormDescription>
                      Enable this language to make it available to users.
                    </FormDescription>
                  </div>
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
                  addLanguageMutation.isPending || updateLanguageMutation.isPending
                }
              >
                {addLanguageMutation.isPending || updateLanguageMutation.isPending
                  ? "Saving..."
                  : isEditing
                  ? "Update Language"
                  : "Add Language"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
