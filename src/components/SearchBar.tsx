/**
 * Reusable Search Bar Component
 * Used across views for search functionality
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
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

interface SearchBarProps {
	value: string;
	onChangeText: (text: string) => void;
	placeholder?: string;
	style?: ViewStyle;
}

export const SearchBar: React.FC<SearchBarProps> = ({
	value,
	onChangeText,
	placeholder = 'Search...',
	style,
}) => {
	const { colors } = useTheme();

	return (
		<View style={[styles.container, { backgroundColor: colors.white }, style]}>
			<Icon name="search-outline" size={20} color={colors.text.muted} />
			<TextInput
				style={styles.input}
				placeholder={placeholder}
				placeholderTextColor={colors.text.muted}
				value={value}
				onChangeText={onChangeText}
			/>
			{value.length > 0 && (
				<TouchableOpacity onPress={() => onChangeText('')} activeOpacity={0.7}>
					<Icon name="close-circle" size={18} color={colors.text.muted} />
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
		paddingVertical: 12,
		borderRadius: 8,
	},
	input: {
		flex: 1,
		marginLeft: 10,
		fontSize: 15,
		padding: 0,
	},
});
