import { useMemo } from 'react';

type ColorOptions = {
  red: string;
  blue: string;
  green: string;
  purple: string;
  orange: string;
  teal: string;
};

export function useThemeColors() {
  // Define predefined color values in HSL format that work well for charts
  const colorOptions = {
    red: '347 91% 57%',     // StyleHub primary red
    blue: '217 91% 57%',    // Blue
    green: '141 66% 47%',   // Green
    purple: '270 76% 54%',  // Purple
    orange: '33 91% 57%',   // Orange
    teal: '180 76% 47%',    // Teal
  };

  // Default to red (StyleHub primary) since we don't have theme context in this component
  const primaryColor = colorOptions.red;

  // Get the name of the current color
  const currentColorName = 'red'; // Default to red

  // Return functions and values related to theme colors
  return {
    colorOptions,
    currentColorName,
    primaryColor,
    isColorSelected: (color: string) => color === primaryColor,
    getColorHsl: (colorName: keyof typeof colorOptions) => `hsl(${colorOptions[colorName]})`,
  };
}