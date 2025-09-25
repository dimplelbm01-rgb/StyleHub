import { z } from "zod";

// Enhanced validation schemas with specific error messages for each field type
export const fieldValidationSchemas = {
  city: z.string()
    .min(1, "City is required")
    .min(2, "City name must be at least 2 characters long")
    .max(50, "City name cannot exceed 50 characters")
    .regex(/^[a-zA-Z\s\-'\.]+$/, "Invalid city name. Only letters, spaces, hyphens (-), apostrophes ('), and periods (.) are allowed"),

  state: z.string()
    .min(1, "State/Province is required")
    .min(2, "State/Province must be at least 2 characters long")
    .max(50, "State/Province cannot exceed 50 characters")
    .regex(/^[a-zA-Z\s\-'\.]+$/, "Invalid state/province. Only letters, spaces, hyphens (-), apostrophes ('), and periods (.) are allowed"),

  zipCode: z.string()
    .min(1, "Postal code is required")
    .min(3, "Postal code must be at least 3 characters")
    .max(10, "Postal code cannot exceed 10 characters")
    .regex(/^\d+$/, "Invalid postal code. Only numbers are allowed"),

  country: z.string()
    .min(1, "Country is required")
    .min(2, "Country name must be at least 2 characters long")
    .max(60, "Country name cannot exceed 60 characters")
    .regex(/^[a-zA-Z\s\-'\.]+$/, "Invalid country name. Only letters, spaces, hyphens (-), apostrophes ('), and periods (.) are allowed"),

  firstName: z.string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name cannot exceed 50 characters")
    .regex(/^[a-zA-Z\s\-'\.]+$/, "Invalid first name. Only letters, spaces, hyphens (-), apostrophes ('), and periods (.) are allowed"),

  lastName: z.string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name cannot exceed 50 characters")
    .regex(/^[a-zA-Z\s\-'\.]+$/, "Invalid last name. Only letters, spaces, hyphens (-), apostrophes ('), and periods (.) are allowed"),

  phone: z.string()
    .min(1, "Phone number is required")
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number cannot exceed 15 digits")
    .regex(/^\d+$/, "Invalid phone number. Only numbers are allowed"),

  email: z.string()
    .min(1, "Email is required")
    .email("Please enter a valid email address (example: user@domain.com)"),

  address: z.string()
    .min(1, "Address is required")
    .min(5, "Address must be at least 5 characters")
    .max(200, "Address cannot exceed 200 characters"),
};

// Real-time input validation functions
export const validateFieldInput = (fieldName: string, value: string): string | null => {
  try {
    switch (fieldName) {
      case 'city':
        fieldValidationSchemas.city.parse(value);
        break;
      case 'state':
        fieldValidationSchemas.state.parse(value);
        break;
      case 'zipCode':
        fieldValidationSchemas.zipCode.parse(value);
        break;
      case 'country':
        fieldValidationSchemas.country.parse(value);
        break;
      case 'firstName':
        fieldValidationSchemas.firstName.parse(value);
        break;
      case 'lastName':
        fieldValidationSchemas.lastName.parse(value);
        break;
      case 'phone':
        fieldValidationSchemas.phone.parse(value);
        break;
      case 'email':
        fieldValidationSchemas.email.parse(value);
        break;
      case 'address':
        fieldValidationSchemas.address.parse(value);
        break;
      default:
        return null;
    }
    return null; // No error
  } catch (error) {
    if (error instanceof z.ZodError) {
      return error.issues[0]?.message || "Invalid input";
    }
    return "Invalid input";
  }
};

// Input filtering functions to prevent invalid characters
export const filterInput = (fieldName: string, value: string): string => {
  switch (fieldName) {
    case 'city':
    case 'state':
    case 'country':
    case 'firstName':
    case 'lastName':
      // Only allow letters, spaces, hyphens, apostrophes, and periods
      return value.replace(/[^a-zA-Z\s\-'\.]/g, '');
    
    case 'zipCode':
      // Only allow numbers
      return value.replace(/[^\d]/g, '');
    
    case 'phone':
      // Only allow numbers
      return value.replace(/[^\d]/g, '');
    
    default:
      return value;
  }
};

// Get helpful placeholder text for each field
export const getFieldPlaceholder = (fieldName: string): string => {
  switch (fieldName) {
    case 'city':
      return "e.g., New York, London, Tokyo";
    case 'state':
      return "e.g., California, Ontario, New South Wales";
    case 'zipCode':
      return "e.g., 12345, 90210, 10001";
    case 'country':
      return "e.g., United States, Canada, United Kingdom";
    case 'firstName':
      return "e.g., John, Mary, David";
    case 'lastName':
      return "e.g., Smith, Johnson, Brown";
    case 'phone':
      return "e.g., 15551234567";
    case 'email':
      return "e.g., john.doe@example.com";
    case 'address':
      return "e.g., 123 Main Street, Apt 4B";
    default:
      return "";
  }
};

// Get field-specific help text
export const getFieldHelpText = (fieldName: string): string => {
  switch (fieldName) {
    case 'city':
      return "Enter your city name using only letters, spaces, hyphens, apostrophes, and periods.";
    case 'state':
      return "Enter your state or province using only letters, spaces, hyphens, apostrophes, and periods.";
    case 'zipCode':
      return "Enter your postal code (3-10 digits) using numbers only.";
    case 'country':
      return "Enter your country name using only letters, spaces, hyphens, apostrophes, and periods.";
    case 'firstName':
      return "Enter your first name using only letters, spaces, hyphens, apostrophes, and periods.";
    case 'lastName':
      return "Enter your last name using only letters, spaces, hyphens, apostrophes, and periods.";
    case 'phone':
      return "Enter your phone number (10-15 digits) using numbers only.";
    case 'email':
      return "Enter a valid email address that you can access for important notifications.";
    case 'address':
      return "Enter your complete street address including apartment or unit number if applicable.";
    default:
      return "";
  }
};