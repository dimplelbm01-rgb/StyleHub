import React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { 
  FormField, 
  FormLabel, 
  FormInput,
  FormCheckbox,
  FormError, 
  FormHelp 
} from "@/components/ui/form-field";
import { Separator } from "@/components/ui/separator";
import { Clock, Save, ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@radix-ui/react-label";
import { Input } from "@/components/ui/input";

const businessHoursSchema = z.object({
  timezone: z.string().min(1, "Timezone is required"),
  defaultHours: z.object({
    monday: z.object({
      enabled: z.boolean(),
      openTime: z.string(),
      closeTime: z.string(),
    }),
    tuesday: z.object({
      enabled: z.boolean(),
      openTime: z.string(),
      closeTime: z.string(),
    }),
    wednesday: z.object({
      enabled: z.boolean(),
      openTime: z.string(),
      closeTime: z.string(),
    }),
    thursday: z.object({
      enabled: z.boolean(),
      openTime: z.string(),
      closeTime: z.string(),
    }),
    friday: z.object({
      enabled: z.boolean(),
      openTime: z.string(),
      closeTime: z.string(),
    }),
    saturday: z.object({
      enabled: z.boolean(),
      openTime: z.string(),
      closeTime: z.string(),
    }),
    sunday: z.object({
      enabled: z.boolean(),
      openTime: z.string(),
      closeTime: z.string(),
    }),
  }),
  specialHours: z.array(z.object({
    date: z.string(),
    name: z.string(),
    enabled: z.boolean(),
    openTime: z.string().optional(),
    closeTime: z.string().optional(),
  })),
  holidayMessage: z.string().optional(),
});

type BusinessHoursFormData = z.infer<typeof businessHoursSchema>;

const BusinessHoursPage = () => {
  const { toast } = useToast();
  
  const form = useForm<BusinessHoursFormData>({
    resolver: zodResolver(businessHoursSchema),
    defaultValues: {
      timezone: "America/New_York",
      defaultHours: {
        monday: { enabled: true, openTime: "09:00", closeTime: "17:00" },
        tuesday: { enabled: true, openTime: "09:00", closeTime: "17:00" },
        wednesday: { enabled: true, openTime: "09:00", closeTime: "17:00" },
        thursday: { enabled: true, openTime: "09:00", closeTime: "17:00" },
        friday: { enabled: true, openTime: "09:00", closeTime: "17:00" },
        saturday: { enabled: true, openTime: "10:00", closeTime: "16:00" },
        sunday: { enabled: false, openTime: "10:00", closeTime: "16:00" },
      },
      specialHours: [
        {
          date: "2024-12-25",
          name: "Christmas Day",
          enabled: false,
          openTime: "",
          closeTime: "",
        },
        {
          date: "2024-01-01",
          name: "New Year's Day",
          enabled: false,
          openTime: "",
          closeTime: "",
        },
      ],
      holidayMessage: "We're closed for the holiday. Happy holidays from our team!",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "specialHours",
  });

  const onSubmit = (data: BusinessHoursFormData) => {
    console.log("Business hours updated:", data);
    toast({
      title: "Business Hours Updated",
      description: "Your business hours have been successfully updated.",
    });
  };

  const daysOfWeek = [
    { key: "monday", label: "Monday" },
    { key: "tuesday", label: "Tuesday" },
    { key: "wednesday", label: "Wednesday" },
    { key: "thursday", label: "Thursday" },
    { key: "friday", label: "Friday" },
    { key: "saturday", label: "Saturday" },
    { key: "sunday", label: "Sunday" },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/settings">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Settings
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <Clock className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Business Hours</h1>
            <p className="text-muted-foreground">
              Configure your store's operating hours and holiday schedule
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Timezone</CardTitle>
            <CardDescription>
              Set the timezone for your business hours
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-w-md">
              <Label htmlFor="timezone">Store Timezone</Label>
              <Select value={form.watch("timezone")} onValueChange={(value) => form.setValue("timezone", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                  <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                  <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                  <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                  <SelectItem value="Europe/London">GMT (London)</SelectItem>
                  <SelectItem value="Europe/Paris">CET (Paris)</SelectItem>
                  <SelectItem value="Asia/Tokyo">JST (Tokyo)</SelectItem>
                  <SelectItem value="Asia/Kolkata">IST (Mumbai)</SelectItem>
                  <SelectItem value="Australia/Sydney">AEST (Sydney)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly Schedule</CardTitle>
            <CardDescription>
              Set your regular business hours for each day of the week
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {daysOfWeek.map((day) => (
              <div key={day.key} className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="flex items-center space-x-2 min-w-[120px]">
                  <Switch
                    checked={form.watch(`defaultHours.${day.key}.enabled`)}
                    onCheckedChange={(checked) => 
                      form.setValue(`defaultHours.${day.key}.enabled`, checked)
                    }
                  />
                  <Label className="font-medium">{day.label}</Label>
                </div>
                
                {form.watch(`defaultHours.${day.key}.enabled`) && (
                  <div className="flex items-center gap-2 flex-1">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Open</Label>
                      <Input
                        type="time"
                        className="w-32"
                        {...form.register(`defaultHours.${day.key}.openTime`)}
                      />
                    </div>
                    <span className="text-muted-foreground">to</span>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Close</Label>
                      <Input
                        type="time"
                        className="w-32"
                        {...form.register(`defaultHours.${day.key}.closeTime`)}
                      />
                    </div>
                  </div>
                )}
                
                {!form.watch(`defaultHours.${day.key}.enabled`) && (
                  <div className="flex-1">
                    <span className="text-muted-foreground">Closed</span>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>Special Hours & Holidays</CardTitle>
                <CardDescription>
                  Configure special operating hours for holidays and special events
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({
                  date: "",
                  name: "",
                  enabled: false,
                  openTime: "09:00",
                  closeTime: "17:00",
                })}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Special Day
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="grid gap-2 flex-1 md:grid-cols-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Date</Label>
                    <Input
                      type="date"
                      {...form.register(`specialHours.${index}.date`)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Name</Label>
                    <Input
                      placeholder="Holiday name"
                      {...form.register(`specialHours.${index}.name`)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Status</Label>
                    <div className="flex items-center space-x-2 pt-2">
                      <Switch
                        checked={form.watch(`specialHours.${index}.enabled`)}
                        onCheckedChange={(checked) => 
                          form.setValue(`specialHours.${index}.enabled`, checked)
                        }
                      />
                      <span className="text-sm">
                        {form.watch(`specialHours.${index}.enabled`) ? "Open" : "Closed"}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Hours</Label>
                    {form.watch(`specialHours.${index}.enabled`) ? (
                      <div className="flex gap-1">
                        <Input
                          type="time"
                          className="w-20"
                          {...form.register(`specialHours.${index}.openTime`)}
                        />
                        <Input
                          type="time"
                          className="w-20"
                          {...form.register(`specialHours.${index}.closeTime`)}
                        />
                      </div>
                    ) : (
                      <div className="pt-2">
                        <span className="text-sm text-muted-foreground">Closed</span>
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(index)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Holiday Message</CardTitle>
            <CardDescription>
              Message to display when the store is closed for holidays
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="holidayMessage">Custom Holiday Message</Label>
              <Input
                id="holidayMessage"
                placeholder="Enter a message for when you're closed"
                {...form.register("holidayMessage")}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline">
            Reset to Defaults
          </Button>
          <Button type="submit">
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
};

export default BusinessHoursPage;