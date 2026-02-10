/**
 * Typography Component
 * Reusable text components with consistent styling
 */

import React from 'react';
import { Text, TextStyle, useColorScheme } from 'react-native';
import { getColors } from '../utils/colors';

type TypographyVariant = 'h1' | 'h2' | 'h3' | 'p' | 'span';

interface TypographyProps {
  children: React.ReactNode;
  variant?: TypographyVariant;
  fontSize?: number;
  color?: string;
  fontWeight?: TextStyle['fontWeight'];
  style?: TextStyle;
  numberOfLines?: number;
}

const defaultStyles: Record<TypographyVariant, TextStyle> = {
  h1: {
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 40,
    letterSpacing: 0.5,
  },
  h2: {
    fontSize: 22,
    fontWeight: 'bold',
    lineHeight: 32,
    letterSpacing: 0.25,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  p: {
    fontSize: 14,
    fontWeight: 'normal',
    lineHeight: 24,
  },
  span: {
    fontSize: 12,
    fontWeight: 'normal',
    lineHeight: 20,
  },
};

export const Typography: React.FC<TypographyProps> = ({
  children,
  variant = 'p',
  fontSize,
  color,
  fontWeight,
  style,
  numberOfLines,
}) => {
  const isDarkMode = useColorScheme() === 'dark';
  const colors = getColors(isDarkMode);

  const combinedStyle: TextStyle = {
    ...defaultStyles[variant],
    color: color ?? colors.text.primary,
    fontFamily: 'Inter',
    ...(fontSize && { fontSize }),
    ...(fontWeight && { fontWeight }),
    ...style,
  };

  return (
    <Text style={combinedStyle} numberOfLines={numberOfLines}>
      {children}
    </Text>
  );
};

// Convenience components for cleaner usage
export const H1: React.FC<Omit<TypographyProps, 'variant'>> = props => (
  <Typography variant="h1" {...props} />
);

export const H2: React.FC<Omit<TypographyProps, 'variant'>> = props => (
  <Typography variant="h2" {...props} />
);

export const H3: React.FC<Omit<TypographyProps, 'variant'>> = props => (
  <Typography variant="h3" {...props} />
);

export const P: React.FC<Omit<TypographyProps, 'variant'>> = props => (
  <Typography variant="p" {...props} />
);

export const Span: React.FC<Omit<TypographyProps, 'variant'>> = props => (
  <Typography variant="span" {...props} />
);
