import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
    FormItem,
    FormLabel,
    FormDescription,
    FormControl,
} from "@/components/ui/form";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function BrandPage() {
    const [singleMode, setSingleMode] = useState(false);
    const [multipleMode, setMultipleMode] = useState(false);

    // Single state object for form fields
    const [brandData, setBrandData] = useState({
        name: "",
        logo: null as File | null,
        description: "",
        color: "#000000",
    });

    const [open, setOpen] = useState(false);

    const handleSingleModeChange = (val: boolean) => {
        setSingleMode(val);
        if (val) {
            setMultipleMode(false);
            setOpen(true);
        }
    };

    const handleChange = (
        field: keyof typeof brandData,
        value: string | File | null
    ) => {
        setBrandData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Brand Data Submitted:", brandData);
        setOpen(false);
        setSingleMode(false)

        console.log("brandData", brandData)
    };

    return (
        <div className="container px-4 py-8">
            <h1 className="text-2xl font-bold mb-6">Brand Mode</h1>

            <Card>
                <CardContent className="space-y-6">
                    {/* Single Mode */}
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                            <FormLabel className="text-base font-medium">Single Mode</FormLabel>
                            <FormDescription>
                                Sell one product at a time — ideal for exclusive or
                                limited-edition items. This mode highlights your product
                                individually to maximize visibility.
                            </FormDescription>
                        </div>
                        <FormControl>
                            <Switch checked={singleMode} onCheckedChange={handleSingleModeChange} />
                        </FormControl>
                    </FormItem>

                    {/* Multiple Mode */}
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                            <FormLabel className="text-base font-medium">Multiple Mode</FormLabel>
                            <FormDescription>
                                Allow customers to buy multiple products together — great for
                                bundles, upselling, or offering variety in one purchase.
                            </FormDescription>
                        </div>
                        <FormControl>
                            <Switch
                                checked={multipleMode}
                                onCheckedChange={(val) => {
                                    setMultipleMode(val);
                                    if (val) setSingleMode(false);
                                }}
                            />
                        </FormControl>
                    </FormItem>
                </CardContent>
            </Card>

            {/* Modal */}
            <Dialog
                open={open}
                onOpenChange={(val) => {
                    setOpen(val);
                    if (!val) {
                        setSingleMode(false); 
                    }
                }}
            >
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Brand Detail Form</DialogTitle>
                        <DialogDescription>
                            Fill in the details for your brand to continue.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Brand Name */}
                        <div>
                            <FormLabel>Brand Name</FormLabel>
                            <Input
                                type="text"
                                value={brandData.name}
                                onChange={(e) => handleChange("name", e.target.value)}
                                placeholder="Enter brand name"
                                required
                            />
                        </div>

                        {/* Brand Logo */}
                        <div>
                            <FormLabel>Brand Logo</FormLabel>
                            <Input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    handleChange("logo", e.target.files ? e.target.files[0] : null)
                                }
                            />
                            {brandData.logo && (
                                <p className="text-sm text-gray-500 mt-1">
                                    Selected: {brandData.logo.name}
                                </p>
                            )}
                        </div>

                        {/* Brand Description */}
                        <div>
                            <FormLabel>Brand Description</FormLabel>
                            <Textarea
                                value={brandData.description}
                                onChange={(e) => handleChange("description", e.target.value)}
                                placeholder="Enter brand description"
                                rows={3}
                            />
                        </div>

                        {/* Brand Theme Color */}
                        <div>
                            <FormLabel>Brand Theme Color</FormLabel>
                            <div className="flex items-center gap-2">
                                <Input
                                    type="color"
                                    value={brandData.color}
                                    onChange={(e) => handleChange("color", e.target.value)}
                                    className="w-16 h-10 p-1"
                                />
                                <Input
                                    type="text"
                                    value={brandData.color}
                                    onChange={(e) => handleChange("color", e.target.value)}
                                    placeholder="#000000"
                                />
                            </div>
                        </div>

                        {/* Actions */}
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setOpen(false);
                                    setSingleMode(false);
                                }}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">Save Brand</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
