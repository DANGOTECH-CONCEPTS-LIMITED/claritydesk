/**
 * App Color Palette
 * Central color definitions for ClarityDesk
 */

export const Colors = {
  // Primary Colors
  primary: '#07273F', // Deep navy blue - main brand color
  secondary: '#2D3035', // Dark gray - secondary elements
  accent: '#44ADB5', // Teal - accent/highlight color

  // Text Colors
  text: {
    primary: '#07273F',
    secondary: '#2D3035',
    muted: '#999999',
    inverse: '#FFFFFF',
  },

  // Background Colors
  background: {
    primary: '#FFFFFF',
    secondary: '#F5F5F5',
    tertiary: '#E8E8E8',
  },

  // Status Colors
  status: {
    success: '#4CAF50',
    error: '#F44336',
    warning: '#FF9800',
    info: '#2196F3',
  },

  // Common Colors
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

// Dark mode color overrides
export const DarkColors = {
  // Primary Colors (same brand colors)
  primary: '#07273F',
  secondary: '#2D3035',
  accent: '#44ADB5',

  // Text Colors
  text: {
    primary: '#FFFFFF',
    secondary: '#B0B0B0',
    muted: '#808080',
    inverse: '#1A1A1A',
  },

  // Background Colors
  background: {
    primary: '#121212',
    secondary: '#1E1E1E',
    tertiary: '#2A2A2A',
  },

  // Status Colors (same as light)
  status: {
    success: '#4CAF50',
    error: '#F44336',
    warning: '#FF9800',
    info: '#2196F3',
  },

  // Common Colors
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

// Helper function to get colors based on color scheme
export const getColors = (isDarkMode: boolean) =>
  isDarkMode ? DarkColors : Colors;
