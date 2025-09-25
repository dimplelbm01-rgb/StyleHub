import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  FormField, 
  FormLabel, 
  FormInput, 
  FormSelect,
  FormTextarea, 
  FormCheckbox,
  FormRadio,
  FormError, 
  FormHelp,
  FormGroup,
  FormCheckboxGroup,
  FormRadioGroup
} from "@/components/ui/form-field";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Save, Eye } from "lucide-react";
import { Link } from "wouter";

const DemoFormPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    category: "",
    description: "",
    notifications: false,
    marketing: false,
    priority: "",
    features: [] as string[],
    status: "active"
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simple validation
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }
    
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (!formData.category) {
      newErrors.category = "Please select a category";
    }

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      console.log("Form submitted:", formData);
      alert("Form submitted successfully! Check console for data.");
    }
  };

  const handleCheckboxChange = (feature: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      features: checked 
        ? [...prev.features, feature]
        : prev.features.filter(f => f !== feature)
    }));
  };

  return (
    <div className="admin-page-content">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/settings">
          <Button variant="ghost" size="sm" className="admin-button">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Settings
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary-blue/10">
            <Eye className="h-5 w-5 text-primary-blue" />
          </div>
          <div>
            <h1 className="admin-page-title">Form Controls Demo</h1>
            <p className="text-body-default text-text-secondary">
              Demonstration of all form control components and styles
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Basic Input Fields */}
          <Card className="admin-card">
            <CardHeader>
              <CardTitle className="admin-card-title">Basic Input Fields</CardTitle>
              <CardDescription className="text-body-small text-text-secondary">
                Standard text inputs with validation
              </CardDescription>
            </CardHeader>
            <CardContent className="admin-card-content">
              <FormField>
                <FormLabel htmlFor="name" required>Full Name</FormLabel>
                <FormInput
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  error={!!errors.name}
                />
                {errors.name && <FormError>{errors.name}</FormError>}
                <FormHelp>This will be displayed as your public name</FormHelp>
              </FormField>

              <FormField>
                <FormLabel htmlFor="email" required>Email Address</FormLabel>
                <FormInput
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  error={!!errors.email}
                />
                {errors.email && <FormError>{errors.email}</FormError>}
              </FormField>

              <FormField>
                <FormLabel htmlFor="category" required>Category</FormLabel>
                <FormSelect
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  error={!!errors.category}
                >
                  <option value="">Select a category</option>
                  <option value="electronics">Electronics</option>
                  <option value="clothing">Clothing</option>
                  <option value="home">Home & Garden</option>
                  <option value="books">Books</option>
                  <option value="sports">Sports & Outdoors</option>
                </FormSelect>
                {errors.category && <FormError>{errors.category}</FormError>}
              </FormField>

              <FormField>
                <FormLabel htmlFor="description">Description</FormLabel>
                <FormTextarea
                  id="description"
                  placeholder="Tell us more about yourself or your business..."
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
                <FormHelp>Optional additional information (max 500 characters)</FormHelp>
              </FormField>
            </CardContent>
          </Card>

          {/* Checkboxes and Radio Buttons */}
          <Card className="admin-card">
            <CardHeader>
              <CardTitle className="admin-card-title">Selection Controls</CardTitle>
              <CardDescription className="text-body-small text-text-secondary">
                Checkboxes and radio buttons for options
              </CardDescription>
            </CardHeader>
            <CardContent className="admin-card-content">
              <FormField>
                <FormLabel>Notification Preferences</FormLabel>
                <FormCheckboxGroup>
                  <FormCheckbox
                    label="Email notifications"
                    checked={formData.notifications}
                    onChange={(e) => setFormData(prev => ({ ...prev, notifications: e.target.checked }))}
                  />
                  <FormCheckbox
                    label="Marketing communications"
                    checked={formData.marketing}
                    onChange={(e) => setFormData(prev => ({ ...prev, marketing: e.target.checked }))}
                  />
                </FormCheckboxGroup>
                <FormHelp>Choose which emails you'd like to receive</FormHelp>
              </FormField>

              <FormField>
                <FormLabel>Priority Level</FormLabel>
                <FormRadioGroup>
                  <FormRadio
                    name="priority"
                    value="low"
                    label="Low Priority"
                    checked={formData.priority === "low"}
                    onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                  />
                  <FormRadio
                    name="priority"
                    value="medium"
                    label="Medium Priority"
                    checked={formData.priority === "medium"}
                    onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                  />
                  <FormRadio
                    name="priority"
                    value="high"
                    label="High Priority"
                    checked={formData.priority === "high"}
                    onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                  />
                </FormRadioGroup>
              </FormField>

              <FormField>
                <FormLabel>Features Interested In</FormLabel>
                <FormCheckboxGroup horizontal>
                  <FormCheckbox
                    label="Analytics"
                    checked={formData.features.includes("analytics")}
                    onChange={(e) => handleCheckboxChange("analytics", e.target.checked)}
                  />
                  <FormCheckbox
                    label="Reporting"
                    checked={formData.features.includes("reporting")}
                    onChange={(e) => handleCheckboxChange("reporting", e.target.checked)}
                  />
                  <FormCheckbox
                    label="API Access"
                    checked={formData.features.includes("api")}
                    onChange={(e) => handleCheckboxChange("api", e.target.checked)}
                  />
                </FormCheckboxGroup>
              </FormField>

              <FormField>
                <FormLabel>Account Status</FormLabel>
                <FormRadioGroup horizontal>
                  <FormRadio
                    name="status"
                    value="active"
                    label="Active"
                    checked={formData.status === "active"}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                  />
                  <FormRadio
                    name="status"
                    value="inactive"
                    label="Inactive"
                    checked={formData.status === "inactive"}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                  />
                </FormRadioGroup>
              </FormField>
            </CardContent>
          </Card>
        </div>

        {/* Form Summary */}
        <Card className="admin-card mt-6">
          <CardHeader>
            <CardTitle className="admin-card-title">Form Summary</CardTitle>
            <CardDescription className="text-body-small text-text-secondary">
              Review your selections before submitting
            </CardDescription>
          </CardHeader>
          <CardContent className="admin-card-content">
            <div className="grid gap-2 text-body-small">
              <div><strong>Name:</strong> {formData.name || "Not provided"}</div>
              <div><strong>Email:</strong> {formData.email || "Not provided"}</div>
              <div><strong>Category:</strong> {formData.category || "Not selected"}</div>
              <div><strong>Priority:</strong> {formData.priority || "Not selected"}</div>
              <div><strong>Features:</strong> {formData.features.length ? formData.features.join(", ") : "None selected"}</div>
              <div><strong>Status:</strong> 
                <Badge variant={formData.status === "active" ? "default" : "secondary"} className="ml-2">
                  {formData.status}
                </Badge>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <Button type="submit" className="admin-button bg-primary-blue text-white hover:bg-primary-blue-dark">
                <Save className="w-4 h-4 mr-2" />
                Save Form
              </Button>
              <Button type="button" variant="outline" className="admin-button">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default DemoFormPage;