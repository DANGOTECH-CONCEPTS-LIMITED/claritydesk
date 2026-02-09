/**
 * Theme Context
 * Provides dark mode and high contrast state across the app
 */

import React, { createContext, useContext, useState, useMemo } from 'react';
import { Colors, DarkColors } from './colors';

type ThemeColors = typeof Colors;

interface ThemeContextType {
  darkMode: boolean;
  highContrast: boolean;
  setDarkMode: (val: boolean) => void;
  setHighContrast: (val: boolean) => void;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextType>({
  darkMode: false,
  highContrast: false,
  setDarkMode: () => {},
  setHighContrast: () => {},
  colors: Colors,
});

export const useTheme = () => useContext(ThemeContext);

// High contrast overrides (applied on top of light or dark)
const getHighContrastOverrides = (base: ThemeColors): ThemeColors => ({
  ...base,
  text: {
    ...base.text,
    primary: base === Colors ? '#000000' : '#FFFFFF',
    secondary: base === Colors ? '#1A1A1A' : '#E0E0E0',
    muted: base === Colors ? '#333333' : '#CCCCCC',
  },
  background: {
    ...base.background,
    primary: base === Colors ? '#FFFFFF' : '#000000',
    secondary: base === Colors ? '#F0F0F0' : '#0A0A0A',
    tertiary: base === Colors ? '#E0E0E0' : '#1A1A1A',
  },
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [darkMode, setDarkMode] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  const colors = useMemo(() => {
    const base = darkMode ? DarkColors : Colors;
    return highContrast ? getHighContrastOverrides(base) : base;
  }, [darkMode, highContrast]);

  const value = useMemo(
    () => ({ darkMode, highContrast, setDarkMode, setHighContrast, colors }),
    [darkMode, highContrast, colors],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
