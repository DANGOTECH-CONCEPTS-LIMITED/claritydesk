/**
 * Explainers View Component
 * Displays search, filters, and explainer article cards.
 */

import React from 'react';
import {
	View,
	StyleSheet,
	ScrollView,
	TouchableOpacity,
	Dimensions,
	Image,
	Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { FilterChips } from '../components/FilterChips';
import { SearchModal } from '../components/SearchModal';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

const { width } = Dimensions.get('window');

interface ExplainersViewProps {
	onBack: () => void;
	onArticlePress?: (article: ExplainerArticle) => void;
	initialFilter?: string;
}

type ExplainerArticle = {
	id: string;
	title: string;
	category: 'EX Politics' | 'EX Health' | 'EX Education';
	date: string;
	readTime: string;
	imageUrl: string;
};

const CATEGORY_COLORS: Record<ExplainerArticle['category'], string> = {
	'EX Politics': Colors.primary,
	'EX Health': '#1B8E7C',
	'EX Education': '#C17C1A',
};

const FILTERS: Array<'All' | ExplainerArticle['category']> = [
	'All',
	'EX Politics',
	'EX Health',
	'EX Education',
];

const EXPLAINER_ARTICLES: ExplainerArticle[] = [
	{
		id: '1',
		title: 'Understanding Inflation: How It Impacts Everyday Life',
		category: 'EX Politics',
		date: 'Feb 4, 2026',
		readTime: '8 min read',
		imageUrl:
			'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=800&q=80',
	},
	{
		id: '2',
		title: 'How to Verify Information During Election Season',
		category: 'EX Politics',
		date: 'Jan 31, 2026',
		readTime: '7 min read',
		imageUrl:
			'https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?auto=format&fit=crop&w=800&q=80',
	},
	{
		id: '3',
		title: 'Why Civic Engagement Matters for Communities',
		category: 'EX Education',
		date: 'Jan 12, 2026',
		readTime: '6 min read',
		imageUrl:
			'https://images.unsplash.com/photo-1573497491765-dccce02c3021?auto=format&fit=crop&w=800&q=80',
	},
];

const CARD_GAP = 12;
const HORIZONTAL_PADDING = 16;
const CARD_WIDTH = (width - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

export const ExplainersView: React.FC<ExplainersViewProps> = ({ onBack, onArticlePress, initialFilter }) => {
	const { colors } = useTheme();
	const [showSearchModal, setShowSearchModal] = React.useState(false);
	const [selectedFilter, setSelectedFilter] = React.useState<(typeof FILTERS)[number]>(
		(initialFilter as (typeof FILTERS)[number]) || 'All'
	);

	React.useEffect(() => {
		if (initialFilter) {
			setSelectedFilter(initialFilter as (typeof FILTERS)[number]);
		}
	}, [initialFilter]);

	const handleFilterPress = (filter: (typeof FILTERS)[number]) => {
		setSelectedFilter(filter);
	};

	const filteredArticles = React.useMemo(() => {
		return EXPLAINER_ARTICLES.filter(article => {
			return selectedFilter === 'All' || article.category === selectedFilter;
		});
	}, [selectedFilter]);

	const articleCountLabel = `${filteredArticles.length} article${filteredArticles.length === 1 ? '' : 's'}`;

	const openWhatsApp = () => {
		const phone = '256726313565';
		const message = 'Hello ClarityDesk, I would like to inquire about...';
		const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
		Linking.openURL(url);
	};

	// Dynamic styles based on theme
	const dynamicStyles = StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background.primary,
		},
		searchContainer: {
			flexDirection: 'row',
			alignItems: 'center',
			backgroundColor: colors.white,
			paddingHorizontal: 16,
			paddingVertical: 12,
			borderRadius: 8,
		},
		articleCard: {
			width: CARD_WIDTH,
			backgroundColor: colors.background.secondary,
			borderRadius: 14,
			overflow: 'hidden',
			borderWidth: 0.5,
			borderColor: colors.background.tertiary,
			elevation: 2,
			shadowColor: colors.black,
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.08,
			shadowRadius: 4,
		},
		fab: {
			position: 'absolute',
			bottom: 18,
			right: 18,
			width: 56,
			height: 56,
			borderRadius: 28,
			backgroundColor: '#25D366',
			alignItems: 'center',
			justifyContent: 'center',
			elevation: 6,
			shadowColor: colors.black,
			shadowOffset: { width: 0, height: 3 },
			shadowOpacity: 0.3,
			shadowRadius: 4,
		},
	});

	return (
		<View style={dynamicStyles.container}>
			{/* Search Bar - Fixed */}
			<View style={styles.searchSection}>
				<TouchableOpacity
					style={dynamicStyles.searchContainer}
					onPress={() => setShowSearchModal(true)}
					activeOpacity={0.7}
				>
					<Icon name="search-outline" size={20} color={colors.text.muted} />
					<Typography variant="p" color={colors.text.muted} style={styles.searchPlaceholder}>
						Search articles...
					</Typography>
				</TouchableOpacity>
			</View>

			{/* Back - Fixed */}
			<TouchableOpacity onPress={onBack} activeOpacity={0.7} style={[styles.backRow, { backgroundColor: colors.background.primary }]}>
				<Icon name="arrow-back" size={22} color={colors.text.primary} />
				<Typography variant="p" color={colors.text.primary} style={styles.backText}>
					Back
				</Typography>
			</TouchableOpacity>

			<ScrollView
				style={styles.scrollView}
				contentContainerStyle={styles.contentContainer}
				showsVerticalScrollIndicator={false}
			>
				{/* Title */}
				<View style={styles.titleBlock}>
					<Typography variant="h2" color={colors.text.primary} style={styles.title}>
						Explainers
					</Typography>
					<Typography variant="span" color={colors.text.muted} style={styles.subtitle}>
						{articleCountLabel}
					</Typography>
				</View>

				<View style={styles.divider} />

				{/* Filters */}
				<FilterChips
					filters={FILTERS}
					activeFilter={selectedFilter}
					onFilterPress={(filter) => handleFilterPress(filter as (typeof FILTERS)[number])}
				/>

				<View style={styles.divider} />

				{/* Article Cards */}
				<View style={styles.cardsContainer}>
					{filteredArticles.length === 0 ? (
						<View style={styles.emptyState}>
							<Typography variant="p" color={colors.text.muted}>
								No explainers found. Try a different search or filter.
							</Typography>
						</View>
					) : (
						filteredArticles.map(article => (
							<TouchableOpacity
								key={article.id}
								activeOpacity={0.85}
								style={dynamicStyles.articleCard}
								onPress={() => onArticlePress?.(article)}
							>
								<Image source={{ uri: article.imageUrl }} style={styles.articleImage} />
								<View style={styles.articleContent}>
									<View
										style={[styles.categoryBadge, { backgroundColor: CATEGORY_COLORS[article.category] }]}
									>
										<Typography variant="span" color={Colors.white} style={styles.categoryText}>
											{article.category}
										</Typography>
									</View>
									<Typography
										variant="p"
										color={colors.text.primary}
										style={styles.articleTitle}
										numberOfLines={2}
									>
										{article.title}
									</Typography>
									<Typography variant="span" color={colors.text.muted} style={styles.metadata}>
										{article.date}  •  {article.readTime}
									</Typography>
								</View>
							</TouchableOpacity>
						))
					)}
				</View>
			</ScrollView>

			<TouchableOpacity style={dynamicStyles.fab} onPress={openWhatsApp} activeOpacity={0.85}>
				<Icon name="logo-whatsapp" size={28} color={colors.white} />
			</TouchableOpacity>

			{/* Search Modal */}
			<SearchModal
				visible={showSearchModal}
				onClose={() => setShowSearchModal(false)}
			/>
		</View>
	);
};

const styles = StyleSheet.create({
	scrollView: {
		flex: 1,
	},
	contentContainer: {
		paddingBottom: 80,
	},
	searchSection: {
		backgroundColor: Colors.primary,
		paddingHorizontal: 16,
		paddingTop: 14,
		paddingBottom: 20,
	},
	searchPlaceholder: {
		flex: 1,
		marginLeft: 10,
		fontSize: 15,
	},
	backRow: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingHorizontal: HORIZONTAL_PADDING,
		paddingTop: 16,
		paddingBottom: 8,
		gap: 4,
	},
	backText: {
		fontSize: 15,
		fontWeight: '500',
	},
	titleBlock: {
		paddingHorizontal: HORIZONTAL_PADDING,
		marginBottom: 16,
	},
	title: {
		fontSize: 24,
		fontWeight: '700',
		lineHeight: 32,
	},
	subtitle: {
		fontSize: 13,
		marginTop: 4,
	},
	divider: {
		height: 1,
		backgroundColor: Colors.background.tertiary,
		marginHorizontal: HORIZONTAL_PADDING,
		marginBottom: 16,
	},
	cardsContainer: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		paddingHorizontal: HORIZONTAL_PADDING,
		gap: CARD_GAP,
	},
	emptyState: {
		paddingHorizontal: 20,
		paddingVertical: 40,
		alignItems: 'center',
		justifyContent: 'center',
	},
	articleImage: {
		width: '100%',
		height: 120,
	},
	articleContent: {
		paddingHorizontal: 14,
		paddingVertical: 14,
	},
	categoryBadge: {
		alignSelf: 'flex-start',
		paddingHorizontal: 12,
		paddingVertical: 4,
		borderRadius: 12,
		marginBottom: 10,
	},
	categoryText: {
		fontSize: 11,
		fontWeight: '600',
		letterSpacing: 0.5,
	},
	articleTitle: {
		fontSize: 14,
		fontWeight: '600',
		lineHeight: 20,
		marginBottom: 8,
	},
	metadata: {
		fontSize: 11,
	},
});
