import React, { createContext, useContext, ReactNode } from 'react';
import { useRegionalSettings } from '@/hooks/use-regional-settings';
import * as FormatUtils from '@/lib/format-utils';

interface RegionalSettings {
  defaultCountry: string;
  defaultLanguage: string;
  supportedLanguages: string[];
  timezone: string;
  defaultCurrency: string;
  enableMultiCurrency: boolean;
  supportedCurrencies: string[];
  currencyDisplayFormat: string;
  dateFormat: string;
  timeFormat: string;
  numberFormat: string;
  addressFormat: string;
  measurementUnit: string;
  weightUnit: string;
  dimensionUnit: string;
  temperatureUnit: string;
}

interface RegionalContextType {
  settings: RegionalSettings | undefined;
  isLoading: boolean;
  error: Error | null;

  // Formatting functions that use current regional settings
  formatCurrency: (amount: number, currency?: string) => string;
  formatDate: (date: Date | string, options?: Intl.DateTimeFormatOptions) => string;
  formatTime: (date: Date | string) => string;
  formatNumber: (number: number, options?: Intl.NumberFormatOptions) => string;
  formatAddress: (address: any) => string;
  formatWeight: (weight: number) => string;
  formatDimension: (dimension: number) => string;
  formatTemperature: (temperature: number) => string;

  // Conversion functions
  convertWeight: (weight: number, fromUnit: string, toUnit: string) => number;
  convertDimension: (dimension: number, fromUnit: string, toUnit: string) => number;
  convertTemperature: (temperature: number, fromUnit: string, toUnit: string) => number;
}

const RegionalContext = createContext<RegionalContextType | undefined>(undefined);

export function RegionalProvider({ children }: { children: ReactNode }) {
  const { data: settings, isLoading, error, refetch } = useRegionalSettings();

  // Auto-refetch settings when the page becomes visible again
  React.useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        refetch();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [refetch]);

  // Create formatting functions that use current settings
  const formatCurrency = (amount: number, currency?: string) => {
    if (!settings) return `$${amount.toFixed(2)}`;
    try {
      return FormatUtils.formatCurrency(amount, settings, currency);
    } catch (error) {
      console.error('Currency formatting error:', error);
      return `$${amount.toFixed(2)}`;
    }
  };

  const formatDate = (date: Date | string, options?: Intl.DateTimeFormatOptions) => {
    if (!settings) return new Date(date).toLocaleDateString();
    return FormatUtils.formatDate(date, settings, options);
  };

  const formatTime = (date: Date | string) => {
    if (!settings) return new Date(date).toLocaleTimeString();
    return FormatUtils.formatTime(date, settings);
  };

  const formatNumber = (number: number, options?: Intl.NumberFormatOptions) => {
    if (!settings) return number.toLocaleString();
    return FormatUtils.formatNumber(number, settings, options);
  };

  const formatAddress = (address: any) => {
    if (!settings) return Object.values(address).filter(Boolean).join(', ');
    return FormatUtils.formatAddress(address, settings);
  };

  const formatWeight = (weight: number) => {
    if (!settings) return `${weight} kg`;
    return FormatUtils.formatWeight(weight, settings);
  };

  const formatDimension = (dimension: number) => {
    if (!settings) return `${dimension} cm`;
    return FormatUtils.formatDimension(dimension, settings);
  };

  const formatTemperature = (temperature: number) => {
    if (!settings) return `${temperature}°C`;
    return FormatUtils.formatTemperature(temperature, settings);
  };

  const convertWeight = (weight: number, fromUnit: string, toUnit: string) => {
    return FormatUtils.convertWeight(weight, fromUnit, toUnit);
  };

  const convertDimension = (dimension: number, fromUnit: string, toUnit: string) => {
    return FormatUtils.convertDimension(dimension, fromUnit, toUnit);
  };

  const convertTemperature = (temperature: number, fromUnit: string, toUnit: string) => {
    return FormatUtils.convertTemperature(temperature, fromUnit, toUnit);
  };

  return (
    <RegionalContext.Provider value={{
      settings,
      isLoading,
      error,
      formatCurrency,
      formatDate,
      formatTime,
      formatNumber,
      formatAddress,
      formatWeight,
      formatDimension,
      formatTemperature,
      convertWeight,
      convertDimension,
      convertTemperature,
    }}>
      {children}
    </RegionalContext.Provider>
  );
}

export function useRegional() {
  const context = useContext(RegionalContext);
  if (context === undefined) {
    throw new Error('useRegional must be used within a RegionalProvider');
  }
  return context;
}