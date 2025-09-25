import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Edit,
  Trash2,
  Tag,
  ArrowLeft,
  Search,
  Filter,
  Download,
  FileText,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import { Link } from "wouter";

type Category = {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  parentId?: number;
  level: number;
  sortOrder: number;
  isActive: boolean;
  metaTitle?: string;
  metaDescription?: string;
  children?: Category[];
  parentCategory?: Category;
};

const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  image: z.string().optional(),
  icon: z.string().optional(),
  parentId: z.number().min(1, "Parent subcategory is required"),
  level: z.number().default(3),
  sortOrder: z.number().default(0),
  isActive: z.boolean().default(true),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
});

type CategoryFormData = z.infer<typeof categorySchema>;

const DetailCategoriesManager: React.FC = () => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [selectedParent, setSelectedParent] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterByParent, setFilterByParent] = useState<number | null>(null);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [selectedImportSubcategory, setSelectedImportSubcategory] = useState<
    number | null
  >(null);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<any[]>([]);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(
    null,
  );
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      image: "",
      icon: "",
      parentId: 0,
      level: 3,
      sortOrder: 0,
      isActive: true,
      metaTitle: "",
      metaDescription: "",
    },
  });

  // Fetch all categories
  const { data: allCategories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["/api/admin/deatilscategories"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Get subcategories (level 2) for parent selection
  const subcategories = allCategories.filter((cat) => cat.level === 2);

  // Get detail categories (level 3)
  const detailCategories = allCategories.filter((cat) => cat.level === 3);

  // Filter detail categories based on search and parent filter
  const filteredDetailCategories = detailCategories.filter((category) => {
    const matchesSearch =
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (category.description &&
        category.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesParentFilter = filterByParent
      ? category.parentId === filterByParent
      : true;

    return matchesSearch && matchesParentFilter;
  });

  // Auto-generate slug from name
  const generateSlug = (name: string): string => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  // Watch name field to auto-generate slug
  const nameValue = form.watch("name");
  useEffect(() => {
    if (nameValue && !editingCategory) {
      form.setValue("slug", generateSlug(nameValue));
    }
  }, [nameValue, form, editingCategory]);

  // Create category mutation
  const createCategoryMutation = useMutation({
    mutationFn: async (data: CategoryFormData) => {
      return apiRequest("POST", "/api/admin/categories", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/admin/detail-categories"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Detail category created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create detail category",
        variant: "destructive",
      });
    },
  });

  // Update category mutation
  const updateCategoryMutation = useMutation({
    mutationFn: async (data: CategoryFormData & { id: number }) => {
      return apiRequest("PUT", `/api/admin/categories/${data.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/admin/detail-categories"] });
      setEditingCategory(null);
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Detail category updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update detail category",
        variant: "destructive",
      });
    },
  });

  // Delete category mutation
  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/admin/detail-categories"] });
      toast({
        title: "Success",
        description: "Detail category deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete detail category",
        variant: "destructive",
      });
    },
  });

  // Import detail categories mutation
  const importDetailCategoriesMutation = useMutation({
    mutationFn: async (data: { parentId: number; detailCategories: any[] }) => {
      return apiRequest("POST", "/api/admin/detail-categories/import", data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["/api/admin/deatilscategories"],
      });
      setIsImportDialogOpen(false);
      setImportFile(null);
      setImportPreview([]);
      setSelectedImportSubcategory(null);

      toast({
        title: "Import Successful",
        description: `${data.imported} detail categories imported successfully`,
      });

      if (data.errors && data.errors.length > 0) {
        console.warn("Import warnings:", data.errors);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Import Failed",
        description: error.message || "Failed to import detail categories",
        variant: "destructive",
      });
    },
  });

  // Handle form submission
  const onSubmit = (data: CategoryFormData) => {
    data.level = 3; // Ensure level is always 3 for detail categories

    if (editingCategory) {
      updateCategoryMutation.mutate({ ...data, id: editingCategory.id });
    } else {
      createCategoryMutation.mutate(data);
    }
  };

  // Handle edit category
  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    form.reset({
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      image: category.image || "",
      icon: category.icon || "",
      parentId: category.parentId || 0,
      level: category.level,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
      metaTitle: category.metaTitle || "",
      metaDescription: category.metaDescription || "",
    });
    setIsCreateDialogOpen(true);
  };

  // Handle create new category
  const handleCreateNew = () => {
    setEditingCategory(null);
    form.reset({
      name: "",
      slug: "",
      description: "",
      image: "",
      icon: "",
      parentId: 0,
      level: 3,
      sortOrder: 0,
      isActive: true,
      metaTitle: "",
      metaDescription: "",
    });
    setIsCreateDialogOpen(true);
  };

  // Handle delete confirmation
  const handleDeleteClick = (category: Category) => {
    setCategoryToDelete(category);
    setIsDeleteDialogOpen(true);
  };

  // Confirm delete
  const confirmDelete = () => {
    if (categoryToDelete) {
      deleteCategoryMutation.mutate(categoryToDelete.id);
      setIsDeleteDialogOpen(false);
      setCategoryToDelete(null);
    }
  };

  // Get parent category path
  const getParentPath = (category: Category): string => {
    if (!category.parentId) return "";

    const parent = allCategories.find((c) => c.id === category.parentId);
    if (!parent) return "";

    // Get grandparent (main category)
    const grandparent = parent.parentId
      ? allCategories.find((c) => c.id === parent.parentId)
      : null;

    return grandparent ? `${grandparent.name} > ${parent.name}` : parent.name;
  };

  // Handle file upload for import
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
      toast({
        title: "Invalid File",
        description: "Please select a CSV file",
        variant: "destructive",
      });
      return;
    }

    setImportFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split("\n").filter((line) => line.trim());

      if (lines.length === 0) {
        toast({
          title: "Empty File",
          description: "The CSV file appears to be empty",
          variant: "destructive",
        });
        return;
      }

      // Skip header row and parse data
      const dataLines = lines.slice(1);
      const parsedData = dataLines
        .map((line, index) => {
          const [name, description, image] = line
            .split(",")
            .map((item) => item.trim().replace(/"/g, ""));
          return {
            id: index + 1,
            name,
            description: description || "",
            image: image || "",
          };
        })
        .filter((item) => item.name); // Filter out empty names

      setImportPreview(parsedData);
    };

    reader.readAsText(file);
  };

  // Handle import execution
  const handleImport = () => {
    if (!selectedImportSubcategory || importPreview.length === 0) return;

    importDetailCategoriesMutation.mutate({
      parentId: selectedImportSubcategory,
      detailCategories: importPreview,
    });
  };

  // Download CSV template
  const downloadTemplate = () => {
    const csvContent =
      "name,description,image\nSample Detail Category,Sample description for detail category,https://example.com/image.jpg\nRunning Shoes,Athletic footwear for running and jogging,https://example.com/running-shoes.jpg\nCasual T-Shirts,Comfortable everyday t-shirts,https://example.com/tshirt.jpg\n";
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "detail_categories_template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Close import dialog
  const closeImportDialog = () => {
    setIsImportDialogOpen(false);
    setImportFile(null);
    setImportPreview([]);
    setSelectedImportSubcategory(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              Detail Categories
            </h2>
            <p className="text-muted-foreground">
              Manage Level 3 detail categories - specific product
              classifications
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsImportDialogOpen(true)}>
            <Download className="mr-2 h-4 w-4" />
            Import CSV
          </Button>
          <Button onClick={handleCreateNew}>
            <Plus className="mr-2 h-4 w-4" />
            Add Detail Category
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>{/* <CardTitle>Filters</CardTitle> */}</CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search detail categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={filterByParent?.toString() || "all"}
              onValueChange={(value) =>
                setFilterByParent(value === "all" ? null : parseInt(value))
              }
            >
              <SelectTrigger className="w-full sm:w-[250px]">
                <SelectValue placeholder="Filter by subcategory" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subcategories</SelectItem>
                {subcategories.map((sub) => (
                  <SelectItem key={sub.id} value={sub.id.toString()}>
                    {getParentPath(sub)} &gt; {sub.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Detail Categories Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Tag className="h-5 w-5" />
            <span>Detail Categories</span>
            <Badge variant="outline">
              {filteredDetailCategories.length} categories
            </Badge>
          </CardTitle>
          <CardDescription>
            Third-level categories for specific product classification
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredDetailCategories.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Parent Path</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Sort Order</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDetailCategories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{category.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {category.slug}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{getParentPath(category)}</div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={category.isActive ? "default" : "secondary"}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>{category.sortOrder}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditCategory(category)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteClick(category)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {searchQuery || filterByParent
                ? "No detail categories found matching your filters."
                : "No detail categories found. Create your first detail category!"}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Import Dialog */}
      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Import Detail Categories</DialogTitle>
            <DialogDescription>
              Upload a CSV file to import multiple detail categories. The CSV
              should have columns: Name, Description, Image URL.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Template Download */}
            <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg">
              <FileText className="h-8 w-8 text-blue-500" />
              <div className="flex-1">
                <h4 className="font-medium">CSV Template</h4>
                <p className="text-sm text-gray-600">
                  Download the template to see the required format
                </p>
              </div>
              <Button variant="outline" onClick={downloadTemplate}>
                <Download className="mr-2 h-4 w-4" />
                Download Template
              </Button>
            </div>

            {/* Subcategory Selection */}
            <div>
              <Label className="text-sm font-medium mb-2 block">
                Select Parent Subcategory
              </Label>
              <Select
                value={selectedImportSubcategory?.toString() || ""}
                onValueChange={(value) =>
                  setSelectedImportSubcategory(parseInt(value))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a subcategory to import detail categories under" />
                </SelectTrigger>
                <SelectContent>
                  {subcategories.map((subcategory) => (
                    <SelectItem
                      key={subcategory.id}
                      value={subcategory.id.toString()}
                    >
                      {getParentPath(subcategory)} &gt; {subcategory.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* File Upload */}
            <div>
              <Label className="text-sm font-medium mb-2 block">
                Upload CSV File
              </Label>
              <Input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={!selectedImportSubcategory}
                className="cursor-pointer"
              />
              <p className="text-xs text-muted-foreground mt-1">
                CSV should contain columns: name, description (optional), image
                (optional)
              </p>
            </div>

            {/* Preview */}
            {importPreview.length > 0 && (
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Preview ({importPreview.length} detail categories)
                </Label>
                <div className="border rounded-md max-h-60 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Image URL</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {importPreview.slice(0, 10).map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">
                            {item.name}
                          </TableCell>
                          <TableCell>{item.description || "—"}</TableCell>
                          <TableCell>{item.image || "—"}</TableCell>
                        </TableRow>
                      ))}
                      {importPreview.length > 10 && (
                        <TableRow>
                          <TableCell
                            colSpan={3}
                            className="text-center text-muted-foreground"
                          >
                            ... and {importPreview.length - 10} more
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={closeImportDialog}>
                Cancel
              </Button>
              <Button
                onClick={handleImport}
                disabled={
                  !selectedImportSubcategory ||
                  !importPreview.length ||
                  importDetailCategoriesMutation.isPending
                }
              >
                {importDetailCategoriesMutation.isPending && (
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                )}
                Import {importPreview.length} Detail Categories
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              detail category "{categoryToDelete?.name}" and remove it from the
              system. Products associated with this category will no longer be
              categorized under it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleteCategoryMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteCategoryMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingCategory
                ? "Edit Detail Category"
                : "Create Detail Category"}
            </DialogTitle>
            <DialogDescription>
              {editingCategory
                ? "Update the detail category information."
                : "Create a new Level 3 detail category for specific product classification."}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Running Shoes" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Slug</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., running-shoes" {...field} />
                      </FormControl>
                      <FormDescription>
                        URL-friendly version of the name
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="parentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parent Subcategory</FormLabel>
                    <Select
                      onValueChange={(value) =>
                        field.onChange(
                          value === "0" ? undefined : parseInt(value),
                        )
                      }
                      value={field.value?.toString() || "0"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a subcategory" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="0">Select a subcategory</SelectItem>
                        {subcategories.map((sub) => (
                          <SelectItem key={sub.id} value={sub.id.toString()}>
                            {getParentPath(sub)} &gt; {sub.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose which subcategory this detail category belongs to
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe this detail category..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="icon"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Icon</FormLabel>
                      <FormControl>
                        <Input placeholder="🏃‍♂️" {...field} />
                      </FormControl>
                      <FormDescription>
                        Emoji or icon for this category
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="sortOrder"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sort Order</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseInt(e.target.value) || 0)
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        Lower numbers appear first
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <div className="space-y-0.5">
                        <FormLabel>Active Status</FormLabel>
                        <FormDescription>
                          Whether this category is visible to customers
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="metaTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Meta Title</FormLabel>
                      <FormControl>
                        <Input placeholder="SEO title..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="metaDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Meta Description</FormLabel>
                      <FormControl>
                        <Input placeholder="SEO description..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end space-x-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    createCategoryMutation.isPending ||
                    updateCategoryMutation.isPending
                  }
                >
                  {editingCategory ? "Update" : "Create"} Detail Category
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DetailCategoriesManager;
