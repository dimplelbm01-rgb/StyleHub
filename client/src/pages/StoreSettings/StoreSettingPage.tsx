import React, { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, getQueryFn, queryClient } from "@/lib/queryClient";

import { useMutation, useQuery } from "@tanstack/react-query";
import PageLoader from "@/Loader/PageLoader";

type StoreSettingsFormData = {
  guestCheckout: string;
  checkoutFlow: string;
  minimumOrderValue: number;
  catalogView: string;
  visibleProduct: string;
};

const StoreSettingPage: React.FC = () => {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<StoreSettingsFormData>({
    defaultValues: {
      guestCheckout: "0",
      checkoutFlow: "1",
      minimumOrderValue: 0,
      catalogView: "0",
      visibleProduct: "0",
    },
  });
  const valueMap = {
    guestCheckout: { enable: 1, disable: 0 },
    checkoutFlow: { single: 1, multi: 2 },
    catalogView: { grid: 1, list: 0 },
    visibleProduct: { hide: 0, unhide: 1 },
  };

  const { toast } = useToast();
  const [isLoadingValue, setIsLoadingValue] = React.useState(false);

  const { data: storeData, isLoading } = useQuery<storeSetting[]>({
    queryKey: ['/api/admin/get_store_setting'],
    queryFn: async () => {
      const response = await fetch("/api/admin/get_store_setting", {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      console.log("response", response);
      if (!response.ok) {
        throw new Error(`Failed to fetch site configuration: ${ response.status }`);
      }
      return response.json();
    },
  });

  console.log("storeSetting", storeData);

  useEffect(() => {
    if (storeData) {
      setValue("guestCheckout", storeData[0]?.guestCheckout);
      setValue("checkoutFlow", storeData[0]?.checkoutFlow);
      setValue("minimumOrderValue", storeData[0]?.minimumOrderValue);
      setValue("catalogView", storeData[0]?.catalogView);
      setValue("visibleProduct", storeData[0]?.visibleProduct);
    }
  }, [storeData]);

  const addStoreSettingMutation = useMutation({
    mutationFn: async (data: ProductFormValues) => {
      setIsLoadingValue(true);
      const res = await apiRequest("POST", "/api/admin/store_setting", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/store_setting"] });
      toast({
        title: "Product added",
        description: "The Store Setting has been added successfully.",
      });
      setIsLoadingValue(false)

    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add product",
        variant: "destructive",
      });
      setIsLoadingValue(false)
    },
  });

  const onSubmit = useCallback(
    (data: ProductFormValues) => {
      console.log("Form submission data:", data);
      console.log("Detail Category ID being submitted:", data.detailCategoryId);
      addStoreSettingMutation.mutate(data);
    },
    [addStoreSettingMutation],
  );

  return (
    <>
      {isLoading && <PageLoader />}
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Store Settings</h1>
        <p className="text-muted-foreground">
          Configure checkout and catalog behavior for your store
        </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>General Store Options</CardTitle>
            <CardDescription>
              Manage checkout, catalog, and product visibility
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Guest Checkout */}
              <div className="space-y-2">
                <Label>Guest Checkout</Label>
                <Select
                  defaultValue="0"
                  onValueChange={(val) => setValue("guestCheckout", val, { shouldValidate: true })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Enable</SelectItem>
                    <SelectItem value="1">Disable</SelectItem>
                  </SelectContent>
                </Select>
                {errors.guestCheckout && (
                  <p className="text-red-500 text-sm">Guest Checkout is required</p>
                )}
              </div>


              {/* <div className="space-y-2">
                <Label>Checkout Flow</Label>
                <Select
                  defaultValue="1"
                  onValueChange={(val) => setValue("checkoutFlow", val, { shouldValidate: true })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Single Step</SelectItem>
                    <SelectItem value="2">Multi Step</SelectItem>
                  </SelectContent>
                </Select>
                {errors.checkoutFlow && (
                  <p className="text-red-500 text-sm">Checkout Flow is required</p>
                )}
              </div> */}


              {/* Minimum Order Value */}
              <div className="space-y-2">
                <Label htmlFor="minimumOrderValue">Minimum Order Value</Label>
                <Input
                  id="minimumOrderValue"
                  type="number"
                  min={0}
                  {...register("minimumOrderValue", {
                    valueAsNumber: true,
                    required: "Minimum Order Value is required",
                  })}
                  placeholder="Enter minimum order value"
                />
                {errors.minimumOrderValue && (
                  <p className="text-red-500 text-sm">
                    {errors.minimumOrderValue.message}
                  </p>
                )}
              </div>

              {/* Catalog View */}
              <div className="space-y-2">
                <Label>Catalog View</Label>
                <Select
                  defaultValue="0"
                  onValueChange={(val) => setValue("catalogView", val, { shouldValidate: true })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Grid</SelectItem>
                    <SelectItem value="1">List</SelectItem>
                  </SelectContent>
                </Select>
                {errors.catalogView && (
                  <p className="text-red-500 text-sm">Catalog View is required</p>
                )}
              </div>

              {/* Visible Product */}
              <div className="space-y-2">
                <Label>Visible Product (Out of Stock)</Label>
                <Select
                  defaultValue="0"
                  onValueChange={(val) => setValue("visibleProduct", val, { shouldValidate: true })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Hide</SelectItem>
                    <SelectItem value="1">Unhide</SelectItem>
                  </SelectContent>
                </Select>
                {errors.visibleProduct && (
                  <p className="text-red-500 text-sm">Visible Product option is required</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" className="min-w-32">
            {isLoadingValue ? <PageLoader /> : "Save Settings"}
          </Button>
        </div>
      </form>
     
    </div>
     </>
  );
};

export default StoreSettingPage;
