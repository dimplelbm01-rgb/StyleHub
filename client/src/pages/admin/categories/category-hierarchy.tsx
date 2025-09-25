import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Edit,
  Trash2,
  ChevronRight,
  ChevronDown,
  FolderTree,
  Tag,
  Layers,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, getQueryFn } from "@/lib/queryClient";

// Category type with enhanced fields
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
  parentId: z.number().optional(),
  level: z.number().default(0),
  sortOrder: z.number().default(0),
  isActive: z.boolean().default(true),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
});

type CategoryFormData = z.infer<typeof categorySchema>;

const CategoryHierarchy: React.FC = () => {
  const [expandedNodes, setExpandedNodes] = useState<Set<number>>(new Set());
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [selectedParent, setSelectedParent] = useState<number | null>(null);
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
      level: 0,
      sortOrder: 0,
      isActive: true,
      metaTitle: "",
      metaDescription: "",
    },
  });

  // Fetch categories with hierarchy
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["/api/admin/categories", "hierarchy"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Build hierarchical structure

  // Create category mutation
  const createCategoryMutation = useMutation({
    mutationFn: async (data: CategoryFormData) => {
      return apiRequest("POST", "/api/admin/categories", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({
        title: "Category created",
        description: "The category has been created successfully.",
      });
      closeDialog();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to create category: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Update category mutation
  const updateCategoryMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: CategoryFormData;
    }) => {
      return apiRequest("PUT", `/api/admin/categories/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({
        title: "Category updated",
        description: "The category has been updated successfully.",
      });
      closeDialog();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to update category: ${error.message}`,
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
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({
        title: "Category deleted",
        description: "The category has been deleted successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to delete category: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: CategoryFormData) => {
    // Auto-generate slug if not provided
    if (!data.slug && data.name) {
      data.slug = data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    }

    // Set parent ID and level based on selection
    if (selectedParent) {
      const parent = findCategoryById(categories, selectedParent);
      if (parent) {
        data.parentId = selectedParent;
        data.level = parent.level + 1;
      }
    }

    if (editingCategory) {
      updateCategoryMutation.mutate({ id: editingCategory.id, data });
    } else {
      createCategoryMutation.mutate(data);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setSelectedParent(category.parentId || null);
    form.reset({
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      image: category.image || "",
      icon: category.icon || "",
      level: category.level,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
      metaTitle: category.metaTitle || "",
      metaDescription: category.metaDescription || "",
    });
    setIsCreateDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this category?")) {
      deleteCategoryMutation.mutate(id);
    }
  };

  const handleQuickAdd = (level: number) => {
    setEditingCategory(null);

    // Reset form with appropriate defaults for the level
    form.reset({
      name: "",
      slug: "",
      description: "",
      image: "",
      icon: "",
      level: level,
      sortOrder: 0,
      isActive: true,
      metaTitle: "",
      metaDescription: "",
    });

    // Set appropriate parent based on level
    if (level === 0) {
      setSelectedParent(null); // Primary categories have no parent
    } else {
      // For levels 1-3, we'll let user select parent in the form
      setSelectedParent(null);
    }

    setIsCreateDialogOpen(true);
  };

  const closeDialog = () => {
    setIsCreateDialogOpen(false);
    setEditingCategory(null);
    setSelectedParent(null);
    form.reset();
  };

  const toggleExpanded = (categoryId: number) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedNodes(newExpanded);
  };

  // Build hierarchy tree
  const buildHierarchy = (cats: Category[]): Category[] => {
    const categoryMap = new Map<number, Category>();
    const rootCategories: Category[] = [];

    // Create category map
    cats.forEach((cat) => {
      categoryMap.set(cat.id, { ...cat, children: [] });
    });

    // Build tree structure
    cats.forEach((cat) => {
      const category = categoryMap.get(cat.id)!;
      if (cat.parentId && categoryMap.has(cat.parentId)) {
        const parent = categoryMap.get(cat.parentId)!;
        parent.children!.push(category);
      } else {
        rootCategories.push(category);
      }
    });

    return rootCategories.sort((a, b) => a.sortOrder - b.sortOrder);
  };

  const findCategoryById = (cats: Category[], id: number): Category | null => {
    for (const cat of cats) {
      if (cat.id === id) return cat;
      if (cat.children) {
        const found = findCategoryById(cat.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const renderCategoryTree = (cats: Category[], depth = 0): React.ReactNode => {
    return cats.map((category) => (
      <div key={category.id} className="space-y-2">
        <div
          className={`flex items-center gap-2 p-3 border rounded-lg hover:bg-gray-50 ${
            depth > 0 ? "ml-6 border-l-2 border-gray-200" : ""
          }`}
        >
          <div className="flex items-center gap-2 flex-1">
            {category.children && category.children.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleExpanded(category.id)}
                className="h-6 w-6 p-0"
              >
                {expandedNodes.has(category.id) ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            )}

            <div className="flex items-center gap-2">
              {depth === 0 && <Layers className="h-5 w-5 text-blue-500" />}
              {depth === 1 && <FolderTree className="h-4 w-4 text-green-500" />}
              {depth === 2 && <Tag className="h-4 w-4 text-orange-500" />}
              {depth === 3 && <Tag className="h-3 w-3 text-purple-500" />}

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-medium">{category.name}</h3>
                  <Badge variant={category.isActive ? "default" : "secondary"}>
                    Level {category.level}
                  </Badge>
                  {!category.isActive && (
                    <Badge variant="secondary">Inactive</Badge>
                  )}
                </div>
                <p className="text-sm text-gray-500">{category.description}</p>
                <p className="text-xs text-gray-400">/{category.slug}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleEdit(category)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDelete(category.id)}
              disabled={deleteCategoryMutation.isPending}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {category.children &&
          category.children.length > 0 &&
          expandedNodes.has(category.id) &&
          renderCategoryTree(category.children, depth + 1)}
      </div>
    ));
  };

  const hierarchicalCategories = buildHierarchy(categories);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Category Management System</h1>
          <p className="text-gray-600 mt-2">
            Complete 4-level hierarchy: Primary → Main → Sub → Detailed
            Categories
          </p>
          <div className="flex gap-4 mt-3 text-sm">
            <div className="flex items-center gap-1">
              <Layers className="h-4 w-4 text-blue-500" />
              <span>Level 0: Primary (Men's Fashion)</span>
            </div>
            <div className="flex items-center gap-1">
              <FolderTree className="h-4 w-4 text-green-500" />
              <span>Level 1: Main (Accessories)</span>
            </div>
            <div className="flex items-center gap-1">
              <Tag className="h-4 w-4 text-orange-500" />
              <span>Level 2: Sub (Watches)</span>
            </div>
            <div className="flex items-center gap-1">
              <Tag className="h-3 w-3 text-purple-500" />
              <span>Level 3: Detailed (Smart Watches)</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => handleQuickAdd(2)} variant="default">
            <Tag className="mr-2 h-4 w-4" />
            Add Level 2 Category
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Add Other Levels
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => handleQuickAdd(0)}>
                <Layers className="mr-2 h-4 w-4 text-blue-500" />
                Add Primary Category (Level 0)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleQuickAdd(1)}>
                <FolderTree className="mr-2 h-4 w-4 text-green-500" />
                Add Main Category (Level 1)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleQuickAdd(3)}>
                <Tag className="mr-2 h-3 w-3 text-purple-500" />
                Add Detailed Category (Level 3)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <div style={{ display: "none" }} />
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? "Edit Category" : "Create Category"}
              </DialogTitle>
              <DialogDescription>
                {editingCategory
                  ? `Update Level ${editingCategory.level} category information`
                  : "Add a new category to your 4-level hierarchy (Primary → Main → Sub → Detailed)"}
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Category name" {...field} />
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
                          <Input placeholder="category-slug" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Category description"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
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
                        <FormLabel>Icon (Lucide icon name)</FormLabel>
                        <FormControl>
                          <Input placeholder="ShoppingBag" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-4">
                  <FormLabel>Parent Category</FormLabel>
                  <Select
                    value={selectedParent?.toString() || ""}
                    onValueChange={(value) =>
                      setSelectedParent(value ? parseInt(value) : null)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select parent category (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">
                        No Parent (Root Category - Level 0)
                      </SelectItem>
                      {categories
                        .filter(
                          (cat) =>
                            cat.level < 3 &&
                            (!editingCategory || cat.id !== editingCategory.id),
                        )
                        .sort(
                          (a, b) =>
                            a.level - b.level || a.sortOrder - b.sortOrder,
                        )
                        .map((cat) => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>
                            {"  ".repeat(cat.level)} {cat.name} (Level{" "}
                            {cat.level})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Level 0: Primary Categories (Men's Fashion, Women's Fashion,
                    etc.)
                    <br />
                    Level 1: Main Categories (Clothing, Footwear, Accessories)
                    <br />
                    Level 2: Subcategories (T-Shirts & Polos, Casual Shoes,
                    Watches)
                    <br />
                    Level 3: Detailed Categories (Cotton T-Shirts, Leather
                    Watches, etc.)
                  </FormDescription>
                </div>

                <div className="grid grid-cols-2 gap-4">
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
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 space-y-0 pt-6">
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormLabel>Active</FormLabel>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <FormField
                    control={form.control}
                    name="metaTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Meta Title</FormLabel>
                        <FormControl>
                          <Input placeholder="SEO meta title" {...field} />
                        </FormControl>
                        <FormDescription>
                          Recommended: 50-60 characters
                        </FormDescription>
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
                          <Textarea
                            placeholder="SEO meta description"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Recommended: 150-160 characters
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={closeDialog}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={
                      createCategoryMutation.isPending ||
                      updateCategoryMutation.isPending
                    }
                  >
                    {editingCategory ? "Update" : "Create"} Category
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Category Tree</CardTitle>
          <CardDescription>
            {hierarchicalCategories.length} root categories with nested
            structure
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : hierarchicalCategories.length === 0 ? (
            <div className="text-center py-8">
              <FolderTree className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No categories found</p>
              <p className="text-sm text-gray-400">
                Create your first category to get started
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {renderCategoryTree(hierarchicalCategories)}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CategoryHierarchy;
