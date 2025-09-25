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
import { FaRegImage } from "react-icons/fa";
import { useMutation, useQuery } from "@tanstack/react-query";
import PageLoader from "@/Loader/PageLoader";
import { Textarea } from "@/components/ui/textarea";
import { Controller } from "react-hook-form";
import { url } from "inspector";

type OrderSettingsFormData = {
    cancelBefore: string;
    cancellationDescription: string;
    refundsWithinHours: number;
    logo?: File;
    storeAddress: string;
    storeWebsiteUrl: string;
    storePhoneNumber: string;
    storeEmail: string;
    storeName: string;
    footer: string;
};

const OrderSettingPage: React.FC = () => {
    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
        getValues,
        control,
    } = useForm<OrderSettingsFormData>({
        defaultValues: {
            cancelBefore: "Shipped",
            cancellationDescription: "",
            refundsWithinHours: 0,
            logo: undefined,
            storeAddress: "",
            storeWebsiteUrl: "",
            storePhoneNumber: "",
            storeEmail: "",
            storeName: "",
            footer: "",
        },
    });
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const { toast } = useToast();
    const [isLoadingValue, setIsLoadingValue] = React.useState(false);
    const [logoPreview, setLogoPreview] = React.useState<string | null>(null);
    const [uploading, setUploading] = React.useState(false);

    const { data: orderData, isLoading } = useQuery<storeSetting[]>({
        queryKey: ['/api/user/get_order_setting'],
        queryFn: async () => {
            const response = await fetch("/api/user/get_order_setting", {
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            console.log("response", response);
            if (!response.ok) {
                throw new Error(`Failed to fetch site configuration: ${response.status}`);
            }
            return response.json();
        },
    });
    console.log("orderData", orderData);

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setValue("logo", file);
            const reader = new FileReader();
            reader.onloadend = () => setLogoPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleLogoClick = () => {
        fileInputRef.current?.click();
    };

    const addOrderSettingMutation = useMutation({
        mutationFn: async (data: OrderSettingsFormData) => {
            setIsLoadingValue(true);
            const res = await apiRequest("POST", "/api/admin/order_setting", data);
            return await res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/admin/order_setting"] });
            toast({
                title: "Order Setting added",
                description: "The Order Setting has been added successfully.",
                duration: 1000,
            });
            setIsLoadingValue(false)

        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to add product",
                variant: "destructive",
                duration: 1000,
            });
            setIsLoadingValue(false)
        },
    });

    const onSubmit = useCallback(
        (data: OrderSettingsFormData) => {
            console.log("form data", data);
            if (!getValues("logo")) {
                toast({
                    title: "Logo Required",
                    description: "Please select a store logo.",
                    variant: "destructive",
                    duration: 1000,
                });
                return;
            }
            addOrderSettingMutation.mutate(data);
        },
        [addOrderSettingMutation, getValues, toast]
    );

    const handleFileUpload = async (file: File) => {
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith("image/")) {
            toast({
                title: "Invalid file type",
                description: "Please upload an image file",
                variant: "destructive",
            });
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast({
                title: "File too large",
                description: "Please upload an image smaller than 5MB",
                variant: "destructive",
            });
            return;
        }

        setUploading(true);

        try {
            const formData = new FormData();
            formData.append("image", file);

            const response = await fetch("/api/upload/image", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                throw new Error("Upload failed");
            }

            const data = await response.json();
            setValue("logo", data.url);        // Set logo field to URL
            setLogoPreview(data.url);          // Show preview

            toast({
                title: "Image uploaded successfully",
                description: "Your image has been uploaded and saved",
            });
        } catch (error) {
            console.error("Upload error:", error);
            toast({
                title: "Upload failed",
                description: "Failed to upload image. Please try again.",
                variant: "destructive",
            });
        } finally {
            setUploading(false);
        }
    };


    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFileUpload(file);
        }
    };

    useEffect(() => {
        if (orderData) {
            setValue("cancelBefore", orderData[0]?.cancelBefore ?? "Shipped");
            setValue("cancellationDescription", orderData[0]?.cancellationDescription);
            setValue("refundsWithinHours", orderData[0]?.refundsWithinHours);
            setValue("logo", orderData[0]?.logo);
            setLogoPreview(orderData[0]?.logo);
            setValue("storeName", orderData[0]?.storeName);
            setValue("storeEmail", orderData[0]?.storeEmail);
            setValue("storePhoneNumber", orderData[0]?.storePhoneNumber);
            setValue("storeWebsiteUrl", orderData[0]?.storeWebsiteUrl);
            setValue("storeAddress", orderData[0]?.storeAddress);
            setValue("footer", orderData[0]?.footer);
        }
    }, [orderData]);
    return (
        <>
            {isLoading && <PageLoader />}
            <div className="space-y-6">
                <h1 className="text-3xl font-bold">Order Settings</h1>
                <p className="text-muted-foreground">
                    Configure checkout and catalog behavior for your store
                </p>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Cancellation and Refunds Rules</CardTitle>
                            <CardDescription>
                                Set up your store's cancellation and refund policies, including when orders can be cancelled and how refunds are processed.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Cancel Before */}
                                <div className="space-y-2">
                                    <Label>Cancel Before</Label>
                                    <Controller
                                        name="cancelBefore"
                                        control={control}
                                        defaultValue="Shipped"
                                        rules={{ required: "Cancel Before is required" }}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value !== undefined ? field.value : "Shipped"}
                                                onValueChange={val => field.onChange(val)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue>
                                                        {field.value === "Shipped" ? "Shipped" : field.value === "Out for Delivery" ? "Out for Delivery" : "Select option"}
                                                    </SelectValue>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Shipped">Shipped</SelectItem>
                                                    <SelectItem value="Out for Delivery">Out for Delivery</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                    {errors.cancelBefore && (
                                        <p className="text-red-500 text-sm">{errors.cancelBefore.message}</p>
                                    )}
                                </div>
                                {/* Catalog View */}
                                <div className="space-y-2">
                                    <Label>Refunds within Hours</Label>
                                    <Input
                                        id="refundsWithinHours"
                                        type="number"
                                        min={0}
                                        {...register("refundsWithinHours", {
                                            valueAsNumber: true,
                                            required: "Refunds Within Hours is required",
                                        })}
                                        placeholder="Enter refunds within hours"
                                    />
                                    {errors.refundsWithinHours && (
                                        <p className="text-red-500 text-sm">{errors.refundsWithinHours.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="cancellationDescription">Cancellation Description</Label>
                                    <Textarea
                                        id="cancellationDescription"
                                        {...register("cancellationDescription", { required: "Cancellation Description is required" })}
                                        placeholder="Enter cancellation description"
                                        rows={3}
                                    />
                                    {errors.cancellationDescription && (
                                        <p className="text-red-500 text-sm">
                                            {errors.cancellationDescription.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                        <CardTitle>Store Invoice Setting</CardTitle>
                                        <CardDescription>
                                            Configure how invoices are generated and displayed for your store’s orders, including invoice format, numbering, and content customization options.
                                        </CardDescription>
                                </div>

                                {/* cancellationDescription Value */}

                                <div className="space-y-2">
                                    <Label>Store Name</Label>
                                    <Input
                                        id="storeName"
                                        type="text"
                                        {...register("storeName", {
                                            required: "Store Name is required",
                                            minLength: { value: 2, message: "Store Name must be at least 2 characters long" },
                                            pattern: { value: /^[A-Za-z]+$/, message: "Store Name must contain only letters" },

                                        })}
                                    />
                                    {errors.storeName && (
                                        <p className="text-red-500 text-sm">{errors.storeName.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label>Store Email</Label>
                                    <Input
                                        id="storeEmail"
                                        type="email"
                                        {...register("storeEmail", {
                                            required: "Store Email is required",
                                            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Store Email must be a valid email address" },
                                        })}
                                    />
                                    {errors.storeEmail && (
                                        <p className="text-red-500 text-sm">{errors.storeEmail.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label>Store Phone_Number</Label>
                                    <Input
                                        id="storePhoneNumber"
                                        type="text"
                                        {...register("storePhoneNumber", {
                                            required: "Store Phone Number is required",
                                            maxLength: { value: 10, message: "Store Phone Number must be at most 10 characters and contain only numbers" },
                                            pattern: { value: /^[0-9]*$/, message: "Store Phone Number must be a valid phone number" },
                                        })}
                                    />
                                    {errors.storePhoneNumber && (
                                        <p className="text-red-500 text-sm">{errors.storePhoneNumber.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label>Store Website URL</Label>
                                    <Input
                                        id="storeWebsiteUrl"
                                        type="text"
                                        {...register("storeWebsiteUrl", {
                                            required: "Store Website URL is required",
                                            pattern: { value: /^(https?:\/\/)?([\w-]+(\.[\w-]+)+)(\/[\w-]*)*\/?$/, message: "Store Website URL must be a valid URL" },
                                        })}
                                    />
                                    {errors.storeWebsiteUrl && (
                                        <p className="text-red-500 text-sm">{errors.storeWebsiteUrl.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="storeAddress">Store Address</Label>
                                    <Textarea
                                        id="storeAddress"
                                        {...register("storeAddress", { required: "Store address is required" })}
                                        placeholder="Enter store address"
                                        rows={3}
                                    />
                                    {errors.storeAddress && (
                                        <p className="text-red-500 text-sm">{errors.storeAddress.message}</p>
                                    )}
                                </div>

                                {/* cancellationDescription Value */}
                                <div className="space-y-2">
                                    <Label htmlFor="footer">Footer</Label>
                                    <Textarea
                                        id="footer"
                                        {...register("footer", {
                                            required: "Footer is required",
                                            minLength: { value: 10, message: "Footer must be at least 10 characters" },
                                        })}
                                        placeholder="Enter footer text"
                                        rows={3}
                                    />
                                    {errors.footer && (
                                        <p className="text-red-500 text-sm">{errors.footer.message}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="logo">Store Logo</Label>
                                    {logoPreview ? (
                                        <img
                                            src={logoPreview}
                                            alt="Logo Preview"
                                            className="mt-2 rounded border h-16 w-16 object-cover cursor-pointer"
                                            onClick={handleLogoClick}
                                            title="Click to change logo"
                                        />
                                    ) : (
                                        <div
                                            className="mt-2 flex items-center justify-center h-16 w-16 border rounded cursor-pointer bg-gray-100"
                                            onClick={handleLogoClick}
                                            title="Click to choose logo"
                                        >
                                            <FaRegImage className="text-3xl text-gray-400" />
                                        </div>
                                    )}
                                    <Input
                                        id="logo"
                                        type="file"
                                        accept="image/*"
                                        ref={fileInputRef}
                                        onChange={handleFileSelect}
                                        style={{ display: "none" }}
                                        disabled={uploading}
                                    />
                                    {uploading && <PageLoader />}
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

            </div >
        </>
    );
};

export default OrderSettingPage;
