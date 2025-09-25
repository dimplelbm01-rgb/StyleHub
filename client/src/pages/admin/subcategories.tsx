import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  FolderTree,
  Tag,
  Loader2,
  Upload,
  FileText,
  Download,
} from "lucide-react";

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  parentId: number | null;
}

interface Subcategory extends Category {
  parentCategory: {
    id: number;
    name: string;
  };
}

const subcategorySchema = z.object({
  name: z.string().min(1, "Subcategory name is required"),
  description: z.string().optional(),
  parentId: z.number().min(1, "Parent category is required"),
  image: z.string().optional(),
});

type SubcategoryFormData = z.infer<typeof subcategorySchema>;

export default function AdminSubcategories() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [editingSubcategory, setEditingSubcategory] =
    useState<Subcategory | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedParentFilter, setSelectedParentFilter] = useState("all");
  const [importFile, setImportFile] = useState<File | null>(null);
  const [selectedImportCategory, setSelectedImportCategory] = useState("");
  const [importPreview, setImportPreview] = useState<any[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch parent categories (categories without parentId)
  const { data: parentCategories = [] } = useQuery({
    queryKey: ["/api/admin/categories", "parent"],
    queryFn: async () => {
      const response = await fetch("/api/admin/categories?parent=true");
      if (!response.ok) throw new Error("Failed to fetch parent categories");
      return response.json();
    },
  });

  // Fetch subcategories (categories with parentId)
  const { data: subcategories = [], isLoading } = useQuery({
    queryKey: ["/api/admin/subcategories", selectedParentFilter, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedParentFilter !== "all")
        params.set("parentId", selectedParentFilter);
      if (searchQuery) params.set("search", searchQuery);

      const response = await fetch(`/api/admin/subcategories?${params}`);
      if (!response.ok) throw new Error("Failed to fetch subcategories");
      return response.json();
    },
  });

  const form = useForm<SubcategoryFormData>({
    resolver: zodResolver(subcategorySchema),
    defaultValues: {
      name: "",
      description: "",
      parentId: 0,
      image: "",
    },
  });

  // Create subcategory mutation
  const createSubcategoryMutation = useMutation({
    mutationFn: async (data: SubcategoryFormData) => {
      const response = await fetch("/api/admin/subcategories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create subcategory");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subcategories"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Subcategory created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create subcategory",
        variant: "destructive",
      });
    },
  });

  // Update subcategory mutation
  const updateSubcategoryMutation = useMutation({
    mutationFn: async (data: SubcategoryFormData & { id: number }) => {
      const response = await fetch(`/api/admin/subcategories/${data.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update subcategory");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subcategories"] });
      setEditingSubcategory(null);
      form.reset();
      toast({
        title: "Success",
        description: "Subcategory updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update subcategory",
        variant: "destructive",
      });
    },
  });

  // Delete subcategory mutation
  const deleteSubcategoryMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/admin/subcategories/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete subcategory");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subcategories"] });
      toast({
        title: "Success",
        description: "Subcategory deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete subcategory",
        variant: "destructive",
      });
    },
  });

  // Import bulk subcategories mutation
  const importSubcategoriesMutation = useMutation({
    mutationFn: async (data: { parentId: number; subcategories: any[] }) => {
      const response = await fetch("/api/admin/subcategories/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to import subcategories");
      return response.json();
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subcategories"] });
      setIsImportDialogOpen(false);
      setImportFile(null);
      setImportPreview([]);
      setSelectedImportCategory("");
      toast({
        title: "Success",
        description: `${result.imported} subcategories imported successfully`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to import subcategories",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SubcategoryFormData) => {
    if (editingSubcategory) {
      updateSubcategoryMutation.mutate({ ...data, id: editingSubcategory.id });
    } else {
      createSubcategoryMutation.mutate(data);
    }
  };

  const handleEdit = (subcategory: Subcategory) => {
    setEditingSubcategory(subcategory);
    form.reset({
      name: subcategory.name,
      description: subcategory.description || "",
      parentId: subcategory.parentId || 0,
      image: subcategory.image || "",
    });
    setIsCreateDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this subcategory?")) {
      deleteSubcategoryMutation.mutate(id);
    }
  };

  const closeDialog = () => {
    setIsCreateDialogOpen(false);
    setEditingSubcategory(null);
    form.reset();
  };

  const closeImportDialog = () => {
    setIsImportDialogOpen(false);
    setImportFile(null);
    setImportPreview([]);
    setSelectedImportCategory("");
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImportFile(file);
      parseCSVFile(file);
    }
  };

  const parseCSVFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split("\n").filter((line) => line.trim());

      if (lines.length < 2) {
        toast({
          title: "Error",
          description:
            "CSV file should have a header row and at least one data row",
          variant: "destructive",
        });
        return;
      }

      const headers = lines[0]
        .split(",")
        .map((h) => h.trim().replace(/"/g, ""));
      const data = lines.slice(1).map((line) => {
        const values = line.split(",").map((v) => v.trim().replace(/"/g, ""));
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || "";
        });
        return row;
      });

      setImportPreview(data);
    };
    reader.readAsText(file);
  };

  const handleImport = () => {
    if (!selectedImportCategory || !importPreview.length) {
      toast({
        title: "Error",
        description: "Please select a category and upload a valid CSV file",
        variant: "destructive",
      });
      return;
    }

    const subcategories = importPreview
      .map((row) => ({
        name: row.name || row.Name || "",
        description: row.description || row.Description || "",
        image: row.image || row.Image || "",
      }))
      .filter((sub) => sub.name.trim());

    if (subcategories.length === 0) {
      toast({
        title: "Error",
        description: "No valid subcategories found in the file",
        variant: "destructive",
      });
      return;
    }

    importSubcategoriesMutation.mutate({
      parentId: parseInt(selectedImportCategory),
      subcategories,
    });
  };

  const downloadTemplate = () => {
    const csvContent =
      "name,description,image\nSample Subcategory,Sample description,https://example.com/image.jpg\n";
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "subcategories_template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const filteredSubcategories = subcategories.filter(
    (subcategory: Subcategory) => {
      const matchesSearch =
        !searchQuery ||
        subcategory.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        subcategory.description
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase());

      const matchesParent =
        selectedParentFilter === "all" ||
        subcategory.parentId?.toString() === selectedParentFilter;

      return matchesSearch && matchesParent;
    },
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Subcategories Management</h1>
          <p className="text-gray-600 mt-2">
            Manage subcategories under parent categories
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog
            open={isImportDialogOpen}
            onOpenChange={setIsImportDialogOpen}
          >
            <DialogTrigger asChild>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Import CSV
              </Button>
            </DialogTrigger>
          </Dialog>
          <Dialog
            open={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
          >
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Subcategory
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingSubcategory
                    ? "Edit Subcategory"
                    : "Create Subcategory"}
                </DialogTitle>
                <DialogDescription>
                  {editingSubcategory
                    ? "Update the subcategory information"
                    : "Add a new subcategory under a parent category"}
                </DialogDescription>
              </DialogHeader>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="parentId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Parent Category</FormLabel>
                        <Select
                          onValueChange={(value) =>
                            field.onChange(parseInt(value))
                          }
                          value={field.value?.toString()}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select parent category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {parentCategories.map((category: Category) => (
                              <SelectItem
                                key={category.id}
                                value={category.id.toString()}
                              >
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subcategory Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter subcategory name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter subcategory description"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="image"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Image URL (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter image URL" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end gap-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={closeDialog}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={
                        createSubcategoryMutation.isPending ||
                        updateSubcategoryMutation.isPending
                      }
                    >
                      {(createSubcategoryMutation.isPending ||
                        updateSubcategoryMutation.isPending) && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      {editingSubcategory ? "Update" : "Create"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Import Dialog */}
        <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Import Subcategories</DialogTitle>
              <DialogDescription>
                Upload a CSV file to import multiple subcategories for a
                selected category
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Category Selection */}
              <div className="space-y-2">
                <Label>Select Parent Category</Label>
                <Select
                  value={selectedImportCategory}
                  onValueChange={setSelectedImportCategory}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a category to import subcategories" />
                  </SelectTrigger>
                  <SelectContent>
                    {parentCategories.map((category: Category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                      >
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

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

              {/* File Upload */}
              <div className="space-y-2">
                <Label>Upload CSV File</Label>
                <Input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="cursor-pointer"
                />
                <p className="text-sm text-gray-500">
                  CSV should contain columns: name, description (optional),
                  image (optional)
                </p>
              </div>

              {/* Preview */}
              {importPreview.length > 0 && (
                <div className="space-y-2">
                  <Label>Preview ({importPreview.length} rows)</Label>
                  <div className="border rounded-lg max-h-60 overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Image URL</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {importPreview.slice(0, 10).map((row, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">
                              {row.name || row.Name || "N/A"}
                            </TableCell>
                            <TableCell>
                              {row.description || row.Description || "N/A"}
                            </TableCell>
                            <TableCell className="max-w-xs truncate">
                              {row.image || row.Image || "N/A"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {importPreview.length > 10 && (
                      <div className="p-2 text-center text-sm text-gray-500 border-t">
                        ... and {importPreview.length - 10} more rows
                      </div>
                    )}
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
                    !selectedImportCategory ||
                    !importPreview.length ||
                    importSubcategoriesMutation.isPending
                  }
                >
                  {importSubcategoriesMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Import {importPreview.length} Subcategories
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          {/* <CardTitle className="text-lg">Filters</CardTitle> */}
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="search">Search Subcategories</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by name or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full md:w-64">
              <Label htmlFor="parent-filter">Parent Category</Label>
              <Select
                value={selectedParentFilter}
                onValueChange={setSelectedParentFilter}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {parentCategories.map((category: Category) => (
                    <SelectItem
                      key={category.id}
                      value={category.id.toString()}
                    >
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subcategories Table */}
      <Card>
        <CardHeader>
          <CardTitle>Subcategories</CardTitle>
          <CardDescription>
            {filteredSubcategories.length} subcategory(ies) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-32">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Parent Category</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubcategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <div className="flex flex-col items-center gap-2">
                        <FolderTree className="h-8 w-8 text-gray-400" />
                        <p className="text-gray-500">No subcategories found</p>
                        <p className="text-sm text-gray-400">
                          Create your first subcategory to get started
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubcategories.map((subcategory: Subcategory) => (
                    <TableRow key={subcategory.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-gray-400" />
                          <span className="font-medium">
                            {subcategory.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {subcategory.parentCategory?.name}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                          {subcategory.slug}
                        </code>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {subcategory.description || "No description"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(subcategory)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(subcategory.id)}
                            disabled={deleteSubcategoryMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
