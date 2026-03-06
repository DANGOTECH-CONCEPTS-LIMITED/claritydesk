/**
 * Typography Component
 * Reusable text components with consistent styling and text size support
 */

import React from 'react';
import { Text, TextStyle } from 'react-native';
import { useTheme } from '../utils/ThemeContext';

// Variants map to design spec:
// h1 = Heading 1 (28px, Bold, Auto line height)
// h2 = Heading 2 (22px, Bold, Auto line height)
// h3 = Heading 3 (18px, Bold, Auto line height)
// p  = Body (14px, Regular, 140% line height)
// bold = Body Bold (14px, Bold, 140% line height)
// span = Caption (12px, Regular, Auto line height)
// caption-bold = Caption Bold (12px, Bold, Auto line height)
type TypographyVariant = 'h1' | 'h2' | 'h3' | 'p' | 'bold' | 'span' | 'caption-bold';

interface TypographyProps {
	children: React.ReactNode;
	variant?: TypographyVariant;
	fontSize?: number;
	color?: string;
	fontWeight?: TextStyle['fontWeight'];
	style?: TextStyle;
	numberOfLines?: number;
}

// Base font sizes
const baseFontSizes: Record<TypographyVariant, number> = {
	h1: 28,
	h2: 22,
	h3: 18,
	p: 14,
	bold: 14,
	span: 12,
	'caption-bold': 12,
};

const defaultStyles: Record<TypographyVariant, TextStyle> = {
	h1: {
		fontSize: 28,
		fontWeight: 'bold',
	},
	h2: {
		fontSize: 22,
		fontWeight: 'bold',
	},
	h3: {
		fontSize: 18,
		fontWeight: 'bold',
	},
	p: {
		fontSize: 14,
		fontWeight: 'normal',
		lineHeight: 20,
	},
	bold: {
		fontSize: 14,
		fontWeight: 'bold',
		lineHeight: 20,
	},
	span: {
		fontSize: 12,
		fontWeight: 'normal',
	},
	'caption-bold': {
		fontSize: 12,
		fontWeight: 'bold',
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
	const { colors, textSize } = useTheme();

	// Calculate text scale factor
	const getScaleFactor = () => {
		switch (textSize) {
			case 'Small':
				return 0.85;
			case 'Large':
				return 1.15;
			default:
				return 1;
		}
	};

	const scaleFactor = getScaleFactor();

	// Get the effective font size: style prop > fontSize prop > variant default
	const effectiveFontSize =
		(style?.fontSize as number) ?? fontSize ?? baseFontSizes[variant];
	const scaledFontSize = effectiveFontSize * scaleFactor;

	const combinedStyle: TextStyle = {
		...defaultStyles[variant],
		color: color ?? colors.text.primary,
		fontFamily: 'Inter',
		...(fontWeight && { fontWeight }),
		...style,
		fontSize: scaledFontSize,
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

export const Bold: React.FC<Omit<TypographyProps, 'variant'>> = props => (
	<Typography variant="bold" {...props} />
);

export const CaptionBold: React.FC<Omit<TypographyProps, 'variant'>> = props => (
	<Typography variant="caption-bold" {...props} />
);
