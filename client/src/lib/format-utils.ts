
// Utility functions for formatting data based on regional settings
export const formatCurrency = (amount: number, settings: any, currency?: string) => {
  const currencyCode = currency || settings?.defaultCurrency || 'USD';
  const format = settings?.currencyDisplayFormat || '$#,##0.00';
  
  // Handle different currency symbols
  const currencySymbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    INR: '₹',
    CAD: 'C$',
    AUD: 'A$',
    CNY: '¥'
  };
  
  const symbol = currencySymbols[currencyCode] || '$';
  
  // Format the amount
  const formattedAmount = amount.toLocaleString('en-US', {
    minimumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
    maximumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
  });
  
  // Apply the format based on currency display format
  if (format.includes('USD') || format.includes(currencyCode)) {
    return format.replace('#,##0.00', formattedAmount).replace(/USD|EUR|GBP|JPY|INR|CAD|AUD|CNY/, currencyCode);
  }
  
  // Default format with symbol
  if (format.startsWith('$')) {
    return symbol + formattedAmount;
  } else if (format.endsWith('$')) {
    return formattedAmount + symbol;
  }
  
  return symbol + formattedAmount;
};

export const formatDate = (date: Date | string, settings: any, options?: Intl.DateTimeFormatOptions) => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const format = settings?.dateFormat || 'MM/DD/YYYY';
  
  // Convert format pattern to locale string
  let localeOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...options
  };
  
  if (format.includes('DD/MM')) {
    // European format
    return dateObj.toLocaleDateString('en-GB', localeOptions);
  } else if (format.includes('YYYY-MM-DD')) {
    // ISO format
    return dateObj.toISOString().split('T')[0];
  }
  
  // Default to US format
  return dateObj.toLocaleDateString('en-US', localeOptions);
};

export const formatTime = (date: Date | string, settings: any) => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const is12Hour = settings?.timeFormat === '12';
  
  return dateObj.toLocaleTimeString('en-US', {
    hour12: is12Hour,
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatNumber = (number: number, settings: any, options?: Intl.NumberFormatOptions) => {
  const format = settings?.numberFormat || '1,234.56';
  
  // Determine locale based on format
  let locale = 'en-US';
  if (format.includes('1.234,56')) {
    locale = 'de-DE'; // German format
  } else if (format.includes('1 234.56')) {
    locale = 'fr-FR'; // French format
  } else if (format.includes("1'234.56")) {
    locale = 'de-CH'; // Swiss format
  }
  
  return number.toLocaleString(locale, options);
};

export const formatAddress = (address: any, settings: any) => {
  const format = settings?.addressFormat || 'us';
  
  if (!address) return '';
  
  const { address1, address2, city, state, zipCode, country } = address;
  
  switch (format) {
    case 'uk':
      return [address1, address2, city, state, zipCode, country].filter(Boolean).join('\n');
    case 'eu':
      return [address1, address2, zipCode + ' ' + city, state, country].filter(Boolean).join('\n');
    case 'international':
      return [address1, address2, city, state + ' ' + zipCode, country].filter(Boolean).join('\n');
    default: // us
      return [address1, address2, city + ', ' + state + ' ' + zipCode, country].filter(Boolean).join('\n');
  }
};

export const formatWeight = (weight: number, settings: any) => {
  const unit = settings?.weightUnit || 'kg';
  return `${weight} ${unit}`;
};

export const formatDimension = (dimension: number, settings: any) => {
  const unit = settings?.dimensionUnit || 'cm';
  return `${dimension} ${unit}`;
};

export const formatTemperature = (temperature: number, settings: any) => {
  const unit = settings?.temperatureUnit || 'celsius';
  const symbol = unit === 'celsius' ? 'C' : 'F';
  return `${temperature}°${symbol}`;
};

// Conversion functions
export const convertWeight = (weight: number, fromUnit: string, toUnit: string) => {
  // Conversion factors to grams
  const factors: Record<string, number> = {
    'g': 1,
    'kg': 1000,
    'oz': 28.3495,
    'lbs': 453.592
  };
  
  if (!factors[fromUnit] || !factors[toUnit]) {
    return weight;
  }
  
  // Convert to grams first, then to target unit
  const grams = weight * factors[fromUnit];
  return parseFloat((grams / factors[toUnit]).toFixed(2));
};

export const convertDimension = (dimension: number, fromUnit: string, toUnit: string) => {
  // Conversion factors to millimeters
  const factors: Record<string, number> = {
    'mm': 1,
    'cm': 10,
    'inches': 25.4,
    'feet': 304.8
  };
  
  if (!factors[fromUnit] || !factors[toUnit]) {
    return dimension;
  }
  
  // Convert to millimeters first, then to target unit
  const mm = dimension * factors[fromUnit];
  return parseFloat((mm / factors[toUnit]).toFixed(2));
};

export const convertTemperature = (temperature: number, fromUnit: string, toUnit: string) => {
  if (fromUnit === toUnit) {
    return temperature;
  }
  
  if (fromUnit === 'celsius' && toUnit === 'fahrenheit') {
    return parseFloat(((temperature * 9/5) + 32).toFixed(1));
  } else if (fromUnit === 'fahrenheit' && toUnit === 'celsius') {
    return parseFloat(((temperature - 32) * 5/9).toFixed(1));
  }
  
  return temperature;
};
