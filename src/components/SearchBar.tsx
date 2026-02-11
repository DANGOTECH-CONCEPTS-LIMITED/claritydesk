/**
 * Reusable Search Bar Component
 * Used across all views and t			<Typography variant="p" color={colors.text.muted} style={styles.placeholder} numberOfLines={1}>
				{placeholder}
			</Typography>SearchModal for consistent search UI.
 *
 * Two modes:
 *  - Pressable: pass `onPress` (renders TouchableOpacity with placeholder text)
 *  - Input:     pass `value` + `onChangeText` (renders TextInput for typing)
 */

import React from 'react';
import {
	View,
	TextInput,
	StyleSheet,
	ViewStyle,
	TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from './Typography';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

interface SearchBarBaseProps {
	placeholder?: string;
	style?: ViewStyle;
	autoFocus?: boolean;
}

interface SearchBarPressableProps extends SearchBarBaseProps {
	onPress: () => void;
	value?: never;
	onChangeText?: never;
}

interface SearchBarInputProps extends SearchBarBaseProps {
	value: string;
	onChangeText: (text: string) => void;
	onPress?: never;
}

type SearchBarProps = SearchBarPressableProps | SearchBarInputProps;

export const SearchBar: React.FC<SearchBarProps> = ({
	value,
	onChangeText,
	onPress,
	placeholder = 'Search articles...',
	style,
	autoFocus,
}) => {
	const { colors, darkMode } = useTheme();

	const containerStyle = [
		styles.container,
		{ backgroundColor: darkMode ? colors.background.tertiary : Colors.white },
		style,
	];

	// Pressable mode — tap to open search modal
	if (onPress) {
		return (
			<TouchableOpacity
				style={containerStyle}
				onPress={onPress}
				activeOpacity={0.7}
			>
				<Icon name="search-outline" size={20} color={colors.text.muted} />
				<Typography variant="p" color={colors.text.muted} style={styles.placeholder}>
					{placeholder}
				</Typography>
			</TouchableOpacity>
		);
	}

	// Input mode — active text input
	return (
		<View style={containerStyle}>
			<Icon name="search-outline" size={20} color={colors.text.muted} />
			<TextInput
				style={[styles.input, { color: darkMode ? '#fff' : colors.text.primary }]}
				placeholder={placeholder}
				placeholderTextColor={colors.text.muted}
				value={value}
				onChangeText={onChangeText}
				autoFocus={autoFocus}
			/>
			{value && value.length > 0 && (
				<TouchableOpacity onPress={() => onChangeText?.('')} activeOpacity={0.7}>
					<Icon name="close-circle" size={20} color={colors.text.muted} />
				</TouchableOpacity>
			)}
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingHorizontal: 16,
		paddingVertical: 10,
		borderRadius: 8,
		gap: 10,
	},
	placeholder: {
		flex: 1,
		fontSize: 15,
	},
	input: {
		flex: 1,
		fontSize: 15,
		padding: 0,
	},
});
