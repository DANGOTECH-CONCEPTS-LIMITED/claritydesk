/**
 * Document Detail View Component
 * Displays a single document with metadata, tabs, and offline save option.
 */

import React from 'react';
import {
	View,
	StyleSheet,
	ScrollView,
	TouchableOpacity,
	TextInput,
	Linking,
	Share,
	Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Typography } from '../components/Typography';
import { SearchModal } from '../components/SearchModal';
import { Colors } from '../utils/colors';
import { useTheme } from '../utils/ThemeContext';

type DocumentCategory = 'Press Releases' | 'Circulars' | 'Legislations' | 'Reports' | 'Other Publications';

interface DocumentData {
	id: string;
	title: string;
	description: string;
	category: DocumentCategory;
	source: string;
	size: string;
	pages: number;
	date: string;
	format: string;
	verified: boolean;
	previewUrl: string;
}

interface DocumentDetailViewProps {
	document: DocumentData;
	onBack: () => void;
}

const getCategoryColors = (category: DocumentCategory) => {
	switch (category) {
		case 'Press Releases':
			return '#102B4C';
		case 'Circulars':
			return '#0F3B4C';
		case 'Legislations':
			return '#1B3A4B';
		case 'Reports':
			return Colors.accent;
		case 'Other Publications':
			return '#0F4A6A';
		default:
			return Colors.primary;
	}
};

export const DocumentDetailView: React.FC<DocumentDetailViewProps> = ({
	document: doc,
	onBack,
}) => {
	const { colors } = useTheme();
	const [activeTab, setActiveTab] = React.useState<'Home' | 'Contents'>('Home');
	const [searchQuery, setSearchQuery] = React.useState('');
	const [showSearchModal, setShowSearchModal] = React.useState(false);

	const categoryBgColor = getCategoryColors(doc.category);
	const cardBg = colors.background.primary === '#FFFFFF' ? '#FFFFFF' : colors.background.primary;

	const handleShare = async () => {
		try {
			await Share.share({
				title: doc.title,
				message: `${doc.title}\n\nSource: ${doc.source}\n\n${doc.previewUrl}`,
			});
		} catch {
			// User cancelled
		}
	};

	const handleDownload = () => {
		if (doc.previewUrl) {
			Linking.openURL(doc.previewUrl);
		}
	};

	const handleSaveOffline = () => {
		Alert.alert('Saved', `"${doc.title}" has been saved for offline access.`);
	};

	const handleSearch = (query: string) => {
		Alert.alert('Search', `Searching for: ${query}`);
	};

	const openWhatsApp = () => {
		const phone = '256726313565';
		const message = 'Hello ClarityDesk, I would like to inquire about...';
		const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
		Linking.openURL(url);
	};

	return (
		<View style={styles.container}>
			<ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
				{/* Search Section - Navy Background */}
				<View style={styles.searchSection}>
					<TouchableOpacity
						style={styles.searchBarContainer}
						onPress={() => setShowSearchModal(true)}
						activeOpacity={0.7}
					>
						<Icon name="search-outline" size={20} color={colors.text.muted} />
						<TextInput
							style={styles.searchInput}
							placeholder="Search articles..."
							placeholderTextColor={colors.text.muted}
							value={searchQuery}
							onChangeText={setSearchQuery}
							editable={false}
							pointerEvents="none"
						/>
					</TouchableOpacity>
				</View>

				{/* Tabs */}
				<View style={styles.tabsContainer}>
					<TouchableOpacity
						style={[styles.tab, activeTab === 'Home' && styles.activeTab]}
						onPress={() => setActiveTab('Home')}
						activeOpacity={0.7}
					>
						<Typography
							variant="p"
							color={activeTab === 'Home' ? Colors.white : Colors.text.secondary}
							style={styles.tabText}
						>
							Home
						</Typography>
					</TouchableOpacity>
					<TouchableOpacity
						style={[styles.tab, activeTab === 'Contents' && styles.activeTab]}
						onPress={() => setActiveTab('Contents')}
						activeOpacity={0.7}
					>
						<Typography
							variant="p"
							color={activeTab === 'Contents' ? Colors.white : Colors.text.secondary}
							style={styles.tabText}
						>
							Contents
						</Typography>
					</TouchableOpacity>
				</View>

				{/* Document Content - White Card */}
				<View style={[styles.contentSection, { backgroundColor: cardBg }]}>
					{/* Category Badge */}
					<View style={[styles.categoryBadge, { backgroundColor: categoryBgColor }]}>
						<Typography variant="span" color={Colors.white} style={styles.categoryLabel}>
							{doc.category}
						</Typography>
					</View>

					{/* Title */}
					<Typography variant="h2" color={Colors.primary} style={styles.docTitle}>
						{doc.title}
					</Typography>

					{/* Document Information Grid */}
					<View style={styles.infoGrid}>
						{/* Source */}
						<View style={styles.infoItem}>
							<View style={styles.infoIconContainer}>
								<Icon name="document-text-outline" size={20} color={Colors.primary} />
							</View>
							<Typography variant="span" color={Colors.text.muted} style={styles.infoLabel}>
								Source
							</Typography>
							<Typography variant="p" color={Colors.primary} style={styles.infoValue}>
								{doc.source}
							</Typography>
						</View>

						{/* Published */}
						<View style={styles.infoItem}>
							<View style={styles.infoIconContainer}>
								<Icon name="calendar-outline" size={20} color={Colors.primary} />
							</View>
							<Typography variant="span" color={Colors.text.muted} style={styles.infoLabel}>
								Published
							</Typography>
							<Typography variant="p" color={Colors.primary} style={styles.infoValue}>
								{doc.date}
							</Typography>
						</View>

						{/* Pages */}
						<View style={styles.infoItem}>
							<View style={styles.infoIconContainer}>
								<Icon name="copy-outline" size={20} color={Colors.primary} />
							</View>
							<Typography variant="span" color={Colors.text.muted} style={styles.infoLabel}>
								Pages
							</Typography>
							<Typography variant="p" color={Colors.primary} style={styles.infoValue}>
								{doc.pages}
							</Typography>
						</View>

						{/* File Size */}
						<View style={styles.infoItem}>
							<View style={styles.infoIconContainer}>
								<Icon name="folder-outline" size={20} color={Colors.primary} />
							</View>
							<Typography variant="span" color={Colors.text.muted} style={styles.infoLabel}>
								File Size
							</Typography>
							<Typography variant="p" color={Colors.primary} style={styles.infoValue}>
								{doc.size}
							</Typography>
						</View>
					</View>

					{/* Save for Offline Card */}
					<View style={styles.offlineCard}>
						<Typography variant="h3" color={Colors.white} style={styles.offlineTitle}>
							Save for Offline Access
						</Typography>
						<Typography variant="p" color="rgba(255,255,255,0.85)" style={styles.offlineDesc}>
							Access all {doc.pages} pages anytime, even without internet connection.
						</Typography>
						<TouchableOpacity style={styles.saveButton} onPress={handleSaveOffline} activeOpacity={0.7}>
							<Typography variant="p" color={Colors.primary} style={styles.saveButtonText}>
								Save Document
							</Typography>
						</TouchableOpacity>
					</View>
				</View>

				{/* Bottom spacing */}
				<View style={styles.bottomSpacer} />
			</ScrollView>

			{/* Back Button - Absolute Positioned */}
			<TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.7}>
				<Icon name="arrow-back" size={22} color={Colors.primary} />
			</TouchableOpacity>

			{/* WhatsApp FAB */}
			<TouchableOpacity style={styles.fab} onPress={openWhatsApp} activeOpacity={0.85}>
				<Icon name="logo-whatsapp" size={26} color={Colors.white} />
			</TouchableOpacity>

			{/* Search Modal */}
			<SearchModal
				visible={showSearchModal}
				onClose={() => setShowSearchModal(false)}
				onSearch={handleSearch}
			/>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: Colors.background.secondary,
	},
	scrollView: {
		flex: 1,
	},
	searchSection: {
		backgroundColor: Colors.primary,
		paddingHorizontal: 16,
		paddingTop: 14,
		paddingBottom: 20,
	},
	searchBarContainer: {
		flexDirection: 'row',
		alignItems: 'center',
		backgroundColor: Colors.white,
		paddingHorizontal: 16,
		paddingVertical: 12,
		borderRadius: 8,
	},
	searchInput: {
		flex: 1,
		marginLeft: 10,
		fontSize: 15,
		color: Colors.text.primary,
		padding: 0,
	},
	tabsContainer: {
		flexDirection: 'row',
		marginHorizontal: 16,
		marginBottom: 16,
		gap: 8,
	},
	tab: {
		flex: 1,
		paddingVertical: 12,
		borderRadius: 8,
		backgroundColor: '#E8EEF0',
		alignItems: 'center',
	},
	activeTab: {
		backgroundColor: Colors.primary,
	},
	tabText: {
		fontSize: 14,
		fontWeight: '600',
	},
	contentSection: {
		paddingHorizontal: 16,
		paddingTop: 24,
		paddingBottom: 20,
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
		marginTop: 8,
	},
	categoryBadge: {
		alignSelf: 'flex-start',
		paddingHorizontal: 14,
		paddingVertical: 6,
		borderRadius: 14,
		marginBottom: 12,
	},
	categoryLabel: {
		fontSize: 13,
		fontWeight: '600',
	},
	docTitle: {
		fontSize: 22,
		fontWeight: '700',
		lineHeight: 28,
		marginBottom: 20,
	},
	infoGrid: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		backgroundColor: Colors.white,
		borderRadius: 12,
		padding: 16,
		marginBottom: 20,
		elevation: 1,
		shadowColor: Colors.black,
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.1,
		shadowRadius: 2,
	},
	infoItem: {
		width: '45%',
		alignItems: 'center',
		paddingVertical: 8,
	},
	infoIconContainer: {
		width: 44,
		height: 44,
		borderRadius: 22,
		backgroundColor: '#E8EEF0',
		alignItems: 'center',
		justifyContent: 'center',
		marginBottom: 10,
	},
	infoLabel: {
		fontSize: 12,
		marginBottom: 2,
	},
	infoValue: {
		fontSize: 15,
		fontWeight: '600',
		textAlign: 'center',
	},
	offlineCard: {
		backgroundColor: Colors.accent,
		borderRadius: 14,
		padding: 20,
		marginBottom: 20,
	},
	offlineTitle: {
		fontSize: 18,
		fontWeight: '700',
		marginBottom: 8,
	},
	offlineDesc: {
		fontSize: 14,
		lineHeight: 20,
		marginBottom: 16,
	},
	saveButton: {
		backgroundColor: Colors.white,
		paddingHorizontal: 20,
		paddingVertical: 10,
		borderRadius: 8,
		alignSelf: 'flex-start',
	},
	saveButtonText: {
		fontSize: 14,
		fontWeight: '700',
	},
	bottomSpacer: {
		height: 80,
	},
	backButton: {
		position: 'absolute',
		top: 14,
		left: 16,
		width: 40,
		height: 40,
		borderRadius: 20,
		backgroundColor: Colors.white,
		alignItems: 'center',
		justifyContent: 'center',
		zIndex: 1,
	},
	fab: {
		position: 'absolute',
		bottom: 16,
		right: 16,
		width: 56,
		height: 56,
		borderRadius: 28,
		backgroundColor: '#25D366',
		alignItems: 'center',
		justifyContent: 'center',
		elevation: 6,
		shadowColor: Colors.black,
		shadowOffset: { width: 0, height: 3 },
		shadowOpacity: 0.3,
		shadowRadius: 4,
	},
});

export default DocumentDetailView;
