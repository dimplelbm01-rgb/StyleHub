import React from "react";

export interface FormFieldProps {
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({ children, className = "" }) => {
  return <div className={`form-group ${className}`}>{children}</div>;
};

export interface FormLabelProps {
  htmlFor?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const FormLabel: React.FC<FormLabelProps> = ({ 
  htmlFor, 
  required = false, 
  children, 
  className = "" 
}) => {
  return (
    <label 
      htmlFor={htmlFor} 
      className={`form-label ${required ? "required" : ""} ${className}`}
    >
      {children}
    </label>
  );
};

export interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  className?: string;
}

export const FormInput: React.FC<FormInputProps> = ({ 
  error = false, 
  className = "", 
  ...props 
}) => {
  return (
    <input 
      className={`form-input ${error ? "error" : ""} ${className}`}
      {...props}
    />
  );
};

export interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const FormSelect: React.FC<FormSelectProps> = ({ 
  error = false, 
  children, 
  className = "", 
  ...props 
}) => {
  return (
    <select 
      className={`form-input form-select ${error ? "error" : ""} ${className}`}
      {...props}
    >
      {children}
    </select>
  );
};

export interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
  className?: string;
}

export const FormTextarea: React.FC<FormTextareaProps> = ({ 
  error = false, 
  className = "", 
  ...props 
}) => {
  return (
    <textarea 
      className={`form-input form-textarea ${error ? "error" : ""} ${className}`}
      {...props}
    />
  );
};

export interface FormCheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  className?: string;
}

export const FormCheckbox: React.FC<FormCheckboxProps> = ({ 
  label, 
  className = "", 
  id,
  ...props 
}) => {
  const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;
  
  return (
    <div className={`flex items-center ${className}`}>
      <input 
        type="checkbox"
        id={checkboxId}
        className="form-checkbox"
        {...props}
      />
      {label && (
        <label htmlFor={checkboxId} className="text-body-small text-text-primary cursor-pointer">
          {label}
        </label>
      )}
    </div>
  );
};

export interface FormRadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  className?: string;
}

export const FormRadio: React.FC<FormRadioProps> = ({ 
  label, 
  className = "", 
  id,
  ...props 
}) => {
  const radioId = id || `radio-${Math.random().toString(36).substr(2, 9)}`;
  
  return (
    <div className={`flex items-center ${className}`}>
      <input 
        type="radio"
        id={radioId}
        className="form-radio"
        {...props}
      />
      {label && (
        <label htmlFor={radioId} className="text-body-small text-text-primary cursor-pointer">
          {label}
        </label>
      )}
    </div>
  );
};

export interface FormErrorProps {
  children: React.ReactNode;
  className?: string;
}

export const FormError: React.FC<FormErrorProps> = ({ children, className = "" }) => {
  return <div className={`form-error ${className}`}>{children}</div>;
};

export interface FormHelpProps {
  children: React.ReactNode;
  className?: string;
}

export const FormHelp: React.FC<FormHelpProps> = ({ children, className = "" }) => {
  return <div className={`form-help ${className}`}>{children}</div>;
};

export interface FormMessageProps {
  children?: React.ReactNode;
  className?: string;
}

export const FormMessage: React.FC<FormMessageProps> = ({ children, className = "" }) => {
  if (!children) return null;
  return <div className={`form-error ${className}`}>{children}</div>;
};

export interface FormGroupProps {
  children: React.ReactNode;
  inline?: boolean;
  className?: string;
}

export const FormGroup: React.FC<FormGroupProps> = ({ 
  children, 
  inline = false, 
  className = "" 
}) => {
  return (
    <div className={`${inline ? "form-group-inline" : "form-group"} ${className}`}>
      {children}
    </div>
  );
};

export interface FormCheckboxGroupProps {
  children: React.ReactNode;
  horizontal?: boolean;
  className?: string;
}

export const FormCheckboxGroup: React.FC<FormCheckboxGroupProps> = ({ 
  children, 
  horizontal = false, 
  className = "" 
}) => {
  return (
    <div className={`form-checkbox-group ${horizontal ? "horizontal" : ""} ${className}`}>
      {children}
    </div>
  );
};

export interface FormRadioGroupProps {
  children: React.ReactNode;
  horizontal?: boolean;
  className?: string;
}

export const FormRadioGroup: React.FC<FormRadioGroupProps> = ({ 
  children, 
  horizontal = false, 
  className = "" 
}) => {
  return (
    <div className={`form-radio-group ${horizontal ? "horizontal" : ""} ${className}`}>
      {children}
    </div>
  );
};