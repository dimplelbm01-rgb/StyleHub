import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Moon, Sun, Palette } from 'lucide-react';
import { useThemeContext } from '@/contexts/theme-context';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const COLOR_OPTIONS = [
  { name: 'Red', value: '347 91% 57%' },
  { name: 'Blue', value: '217 91% 57%' },
  { name: 'Green', value: '141 66% 47%' },
  { name: 'Purple', value: '270 76% 54%' },
  { name: 'Orange', value: '33 91% 57%' },
  { name: 'Teal', value: '180 76% 47%' },
];

export function AdminThemeSettings() {
  const { theme, primaryColor, toggleTheme, setPrimaryColor } = useThemeContext();
  const [open, setOpen] = useState(false);

  const handleColorClick = (color: string) => {
    setPrimaryColor(color);
    setOpen(false);
  };

  return (
    <div className="flex items-center space-x-2">
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleTheme}
        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      >
        <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        <span className="sr-only">Toggle theme</span>
      </Button>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            title="Change primary color"
          >
            <Palette className="h-[1.2rem] w-[1.2rem]" />
            <span className="sr-only">Change theme color</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Theme Colors</CardTitle>
              <CardDescription className="text-xs">Choose your primary color</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                {COLOR_OPTIONS.map((color) => (
                  <Button
                    key={color.value}
                    variant="outline"
                    className="h-8 p-0 relative overflow-hidden"
                    style={{ backgroundColor: `hsl(${color.value})` }}
                    onClick={() => handleColorClick(color.value)}
                    title={color.name}
                  >
                    {primaryColor === color.value && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 text-white">
                        ✓
                      </div>
                    )}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </PopoverContent>
      </Popover>
    </div>
  );
}
