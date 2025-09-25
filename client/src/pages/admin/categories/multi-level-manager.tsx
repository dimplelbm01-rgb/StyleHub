import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, ChevronRight, ChevronDown, FolderTree, Tag, Layers, Move, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiRequest, getQueryFn } from '@/lib/queryClient';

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
  path?: string;
};

const categorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  slug: z.string().min(1, 'Slug is required'),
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

const MultiLevelCategoryManager: React.FC = () => {
  const [expandedNodes, setExpandedNodes] = useState<Set<number>>(new Set());
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [selectedParent, setSelectedParent] = useState<number | null>(null);
  const [targetLevel, setTargetLevel] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'tree' | 'level' | 'flat'>('tree');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      image: '',
      icon: '',
      level: 1,
      sortOrder: 0,
      isActive: true,
      metaTitle: '',
      metaDescription: '',
    },
  });

  // Fetch categories with hierarchy
  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ['/api/admin/categories'],
    queryFn: getQueryFn({ on401: 'throw' }),
  });

  // Build hierarchical structure
  const buildHierarchy = (cats: Category[]): Category[] => {
    const categoryMap = new Map<number, Category>();
    const rootCategories: Category[] = [];

    // Create map and initialize children arrays
    cats.forEach(cat => {
      categoryMap.set(cat.id, { ...cat, children: [] });
    });

    // Build hierarchy
    cats.forEach(cat => {
      const category = categoryMap.get(cat.id);
      if (!category) return;

      if (cat.parentId) {
        const parent = categoryMap.get(cat.parentId);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(category);
        }
      } else {
        rootCategories.push(category);
      }
    });

    return rootCategories;
  };

  // Get categories by level
  const getCategoriesByLevel = (level: number): Category[] => {
    return categories.filter(cat => cat.level === level);
  };

  // Get potential parents for a given level
  const getPotentialParents = (level: number): Category[] => {
    if (level <= 1) return [];
    return categories.filter(cat => cat.level === level - 1);
  };

  // Generate category path
  const getCategoryPath = (category: Category): string => {
    const path: string[] = [];
    let current = category;
    
    while (current) {
      path.unshift(current.name);
      if (current.parentId) {
        current = categories.find(c => c.id === current.parentId)!;
      } else {
        break;
      }
    }
    
    return path.join(' > ');
  };

  // Auto-generate slug from name
  const generateSlug = (name: string): string => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  // Create category mutation
  const createCategoryMutation = useMutation({
    mutationFn: async (data: CategoryFormData) => {
      return apiRequest('POST', '/api/admin/categories', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories'] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: 'Success',
        description: 'Category created successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create category',
        variant: 'destructive',
      });
    },
  });

  // Update category mutation
  const updateCategoryMutation = useMutation({
    mutationFn: async (data: CategoryFormData & { id: number }) => {
      return apiRequest('PUT', `/api/admin/categories/${data.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories'] });
      setEditingCategory(null);
      form.reset();
      toast({
        title: 'Success',
        description: 'Category updated successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update category',
        variant: 'destructive',
      });
    },
  });

  // Delete category mutation
  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/admin/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/categories'] });
      toast({
        title: 'Success',
        description: 'Category deleted successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete category',
        variant: 'destructive',
      });
    },
  });

  // Handle form submission
  const onSubmit = (data: CategoryFormData) => {
    if (selectedParent) {
      data.parentId = selectedParent;
      const parent = categories.find(c => c.id === selectedParent);
      data.level = parent ? parent.level + 1 : 1;
    } else {
      data.level = 1;
    }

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
      description: category.description || '',
      image: category.image || '',
      icon: category.icon || '',
      level: category.level,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
      metaTitle: category.metaTitle || '',
      metaDescription: category.metaDescription || '',
    });
    setSelectedParent(category.parentId || null);
    setIsCreateDialogOpen(true);
  };

  // Handle create subcategory
  const handleCreateSubcategory = (parentCategory: Category) => {
    setSelectedParent(parentCategory.id);
    setTargetLevel(parentCategory.level + 1);
    form.reset({
      name: '',
      slug: '',
      description: '',
      image: '',
      icon: '',
      level: parentCategory.level + 1,
      sortOrder: 0,
      isActive: true,
      metaTitle: '',
      metaDescription: '',
    });
    setIsCreateDialogOpen(true);
  };

  // Toggle node expansion
  const toggleNode = (nodeId: number) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  // Render tree node
  const renderTreeNode = (category: Category, depth: number = 0) => {
    const hasChildren = category.children && category.children.length > 0;
    const isExpanded = expandedNodes.has(category.id);
    const indent = depth * 24;

    return (
      <div key={category.id} className="border rounded-lg mb-2">
        <div 
          className="flex items-center justify-between p-3 hover:bg-muted/50 cursor-pointer"
          style={{ paddingLeft: `${12 + indent}px` }}
        >
          <div className="flex items-center space-x-2">
            {hasChildren && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleNode(category.id)}
                className="h-6 w-6 p-0"
              >
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            )}
            {!hasChildren && <div className="w-6" />}
            
            <Badge variant={category.level === 1 ? 'default' : category.level === 2 ? 'secondary' : 'outline'}>
              L{category.level}
            </Badge>
            
            <div className="flex items-center space-x-2">
              {category.icon && (
                <span className="text-lg">{category.icon}</span>
              )}
              <div>
                <div className="font-medium">{category.name}</div>
                <div className="text-sm text-muted-foreground">
                  {getCategoryPath(category)}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Badge variant={category.isActive ? 'default' : 'secondary'}>
              {category.isActive ? 'Active' : 'Inactive'}
            </Badge>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCreateSubcategory(category)}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Sub
            </Button>
            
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
              onClick={() => deleteCategoryMutation.mutate(category.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="border-t bg-muted/20">
            {category.children?.map(child => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  // Render level view
  const renderLevelView = () => {
    const maxLevel = Math.max(...categories.map(c => c.level), 0);
    
    return (
      <div className="space-y-6">
        {Array.from({ length: maxLevel }, (_, i) => i + 1).map(level => {
          const levelCategories = getCategoriesByLevel(level);
          
          return (
            <Card key={level}>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Layers className="h-5 w-5" />
                  <span>Level {level} Categories</span>
                  <Badge variant="outline">{levelCategories.length} items</Badge>
                </CardTitle>
                <CardDescription>
                  {level === 1 && "Main categories - Top level organization"}
                  {level === 2 && "Subcategories - Second level classification"}
                  {level === 3 && "Sub-subcategories - Third level specification"}
                  {level > 3 && `Level ${level} categories - Deep classification`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {levelCategories.map(category => (
                    <div key={category.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {category.icon && (
                            <span className="text-lg">{category.icon}</span>
                          )}
                          <span className="font-medium">{category.name}</span>
                        </div>
                        <Badge variant={category.isActive ? 'default' : 'secondary'}>
                          {category.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      
                      {category.parentId && (
                        <div className="text-sm text-muted-foreground mb-2">
                          Parent: {categories.find(c => c.id === category.parentId)?.name}
                        </div>
                      )}
                      
                      <div className="text-sm text-muted-foreground mb-3">
                        {getCategoryPath(category)}
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCreateSubcategory(category)}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add Sub
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditCategory(category)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {/* Add new category card */}
                  <div className="border-2 border-dashed rounded-lg p-4 flex items-center justify-center">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setTargetLevel(level);
                        setSelectedParent(null);
                        form.reset({
                          name: '',
                          slug: '',
                          description: '',
                          image: '',
                          icon: '',
                          level: level,
                          sortOrder: 0,
                          isActive: true,
                          metaTitle: '',
                          metaDescription: '',
                        });
                        setIsCreateDialogOpen(true);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Level {level} Category
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const hierarchicalCategories = buildHierarchy(categories);

  if (isLoading) {
    return <div>Loading categories...</div>;
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Multi-Level Category Manager</h1>
          <p className="text-muted-foreground">
            Create and manage unlimited category hierarchy levels
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Select value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tree">Tree View</SelectItem>
              <SelectItem value="level">Level View</SelectItem>
              <SelectItem value="flat">Flat View</SelectItem>
            </SelectContent>
          </Select>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingCategory ? 'Edit Category' : 'Create New Category'}
                </DialogTitle>
                <DialogDescription>
                  {selectedParent 
                    ? `Creating a subcategory under "${categories.find(c => c.id === selectedParent)?.name}"`
                    : 'Creating a new main category'
                  }
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category Name</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                form.setValue('slug', generateSlug(e.target.value));
                              }}
                            />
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
                            <Input {...field} />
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
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {!editingCategory && (
                    <FormItem>
                      <FormLabel>Parent Category</FormLabel>
                      <Select
                        value={selectedParent?.toString() || ''}
                        onValueChange={(value) => {
                          setSelectedParent(value ? parseInt(value) : null);
                          if (value) {
                            const parent = categories.find(c => c.id === parseInt(value));
                            form.setValue('level', parent ? parent.level + 1 : 1);
                          } else {
                            form.setValue('level', 1);
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select parent category (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">No Parent (Main Category)</SelectItem>
                          {categories
                            .filter(cat => !editingCategory || cat.id !== editingCategory.id)
                            .map(category => (
                              <SelectItem key={category.id} value={category.id.toString()}>
                                {getCategoryPath(category)} (Level {category.level})
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="icon"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Icon</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="🏷️ or icon name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="sortOrder"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sort Order</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Active</FormLabel>
                          <FormDescription>
                            Category will be visible to customers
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

                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsCreateDialogOpen(false);
                        setEditingCategory(null);
                        form.reset();
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending}
                    >
                      {editingCategory ? 'Update' : 'Create'} Category
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {viewMode === 'tree' && (
        <div className="space-y-4">
          {hierarchicalCategories.map(category => renderTreeNode(category))}
          {hierarchicalCategories.length === 0 && (
            <div className="text-center py-12">
              <FolderTree className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No categories found</h3>
              <p className="text-muted-foreground mb-4">
                Create your first category to get started
              </p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Category
              </Button>
            </div>
          )}
        </div>
      )}

      {viewMode === 'level' && renderLevelView()}

      {viewMode === 'flat' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(category => (
            <div key={category.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Badge variant={category.level === 1 ? 'default' : 'secondary'}>
                    L{category.level}
                  </Badge>
                  {category.icon && (
                    <span className="text-lg">{category.icon}</span>
                  )}
                  <span className="font-medium">{category.name}</span>
                </div>
                <Badge variant={category.isActive ? 'default' : 'secondary'}>
                  {category.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              
              <div className="text-sm text-muted-foreground mb-3">
                {getCategoryPath(category)}
              </div>
              
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCreateSubcategory(category)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Sub
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEditCategory(category)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MultiLevelCategoryManager;