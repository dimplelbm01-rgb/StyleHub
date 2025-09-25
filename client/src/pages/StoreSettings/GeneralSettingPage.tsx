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
    userNameEmail: string;
    emailPassword: string;
    hostName: string;
    port: string;
    encryption: string;
    mailFromAddress: string;
};

const GeneralSettingPage: React.FC = () => {
    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<StoreSettingsFormData>({
        defaultValues: {
            userNameEmail: "",
            emailPassword: "",
            hostName: "",
            port: "",
            encryption: "",
            mailFromAddress: "",
        },
    });
    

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
                throw new Error(`Failed to fetch site configuration: ${response.status}`);
            }
            return response.json();
        },
    });

    console.log("storeSetting", storeData);

    useEffect(() => {
        if (storeData) {
            setValue("userNameEmail", storeData[0]?.userNameEmail);
            setValue("emailPassword", storeData[0]?.emailPassword);
            setValue("hostName", storeData[0]?.hostName);
            setValue("port", storeData[0]?.port);
            setValue("encryption", storeData[0]?.encryption);
            setValue("mailFromAddress", storeData[0]?.mailFromAddress);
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
                <h1 className="text-3xl font-bold">SMTP Settings</h1>
                <p className="text-muted-foreground">
                    Configure SMTP settings for your store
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
                                {/* UserName/Email */}
                                <div className="space-y-2">
                                    <Label htmlFor="userNameEmail">UserName/Email</Label>
                                    <Input
                                        id="userNameEmail"
                                        type="text"
                                        {...register("userNameEmail", {
                                            required: "UserName/Email is required",
                                        })}
                                        placeholder="Enter user name or email"
                                    />
                                    {errors.userNameEmail && (
                                        <p className="text-red-500 text-sm">
                                            {errors.userNameEmail.message}
                                        </p>
                                    )}
                                </div>

                                {/* UserName/Email */}
                                <div className="space-y-2">
                                    <Label htmlFor="emailPassword">Email Password</Label>
                                    <Input
                                        id="emailPassword"
                                        type="text"
                                        {...register("emailPassword", {
                                            required: "Email Password is required",
                                        })}
                                        placeholder="Enter email password"
                                    />
                                    {errors.emailPassword && (
                                        <p className="text-red-500 text-sm">
                                            {errors.emailPassword.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="hostName">Host Name</Label>
                                    <Input
                                        id="hostName"
                                        type="text"
                                        {...register("hostName", {
                                            required: "Host Name is required",
                                        })}
                                        placeholder="Enter host name"
                                    />
                                    {errors.hostName && (
                                        <p className="text-red-500 text-sm">
                                            {errors.hostName.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="port">Port</Label>
                                    <Input
                                        id="port"
                                        type="text"
                                        {...register("port", {
                                            required: "Port is required",
                                        })}
                                        placeholder="Enter port"
                                    />
                                    {errors.port && (
                                        <p className="text-red-500 text-sm">
                                            {errors.port.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="mailFromAddress">Mail from Address</Label>
                                    <Input
                                        id="mailFromAddress"
                                        type="text"
                                        {...register("mailFromAddress", {
                                            required: "mailFromAddress is required",
                                        })}
                                        placeholder="Enter mail from address"
                                    />
                                    {errors?.mailFromAddress && (
                                        <p className="text-red-500 text-sm">
                                            {errors?.mailFromAddress.message}
                                        </p>
                                    )}
                                </div>


                                {/* Encryption */}
                                <div className="space-y-2">
                                    <Label>Encryption</Label>
                                    <Select
                                        defaultValue="0"
                                        onValueChange={(val) => setValue("encryption", val, { shouldValidate: true })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select option" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="TLS">TLS</SelectItem>
                                            <SelectItem value="SSL">SSL</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors?.encryption && (
                                        <p className="text-red-500 text-sm">Encryption is required</p>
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

export default GeneralSettingPage;
