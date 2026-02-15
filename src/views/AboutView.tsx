/**
 * About View Component
 */

import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Typography } from '../components/Typography';
import { SearchModal } from '../components/SearchModal';
import { Footer } from '../components/Footer';
import { useTheme } from '../utils/ThemeContext';

const HORIZONTAL_PADDING = 16;
const { width } = Dimensions.get('window');

interface AboutViewProps {
  onBack: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onBack: _onBack }) => {
  const { colors } = useTheme();
  const [showSearchModal, setShowSearchModal] = React.useState(false);

  const openWhatsApp = () => {
    const phone = '256726313565';
    const msg = 'Hello ClarityDesk, I would like to inquire about...';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  return (
    <View style={styles.screenBg}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.bgCircleLeft} />
          <View style={styles.bgCircleRight} />
          <View style={styles.headerContent}>
              <Icon name="information-circle-outline" size={70} color="#4EC3D6" />
            <Typography variant="h1" color="#fff" style={styles.title}>
              About Us
            </Typography>
            <Typography variant="h3" color="#C7D8E6" style={styles.subtitle}>
              See the Facts. Find the Fix.
            </Typography>
          </View>
        </View>

        {/* The ClarityDesk Card */}
        <View style={styles.cardContainer}>
          <View style={styles.infoCardHeader}>
            <Typography variant="h2" color="#163D56" style={styles.cardTitle}>
              The ClarityDesk
            </Typography>
          </View>

          <Typography variant="p" color="#22313F" style={styles.cardBody}>
            The ClarityDesk is a media integrity project based in Juba, South Sudan, launched on 1 June 2025. We publish verified information, solutions-oriented journalism, and data-driven stories to bring clarity in an environment affected by misinformation, bias, and sensationalism.
          </Typography>

          <Typography variant="p" color="#7B8A99" style={styles.cardSource}>
            Sourced in part from AFP Fact-Check, Talk of Juba, Sudans Post.
          </Typography>

        </View>

        {/* Why We Exist */}
        <View style={styles.infoCard}>
          <View style={styles.infoCardHeader}>
            <Icon name="search-outline" size={24} color="#4EC3D6" style={styles.infoCardIcon} />
            <Typography variant="h2" color="#163D56" style={styles.infoCardTitle}>
              Why We Exist
            </Typography>
          </View>

          <Typography variant="p" style={styles.infoCardBody}>
            In South Sudan, misinformation spreads quickly, especially on social media, fueling confusion, polarisation, and distrust. At the same time, public conversations often focus on problems without highlighting workable solutions or accessible data that can inform decisions.
          </Typography>
        </View>

        {/* Mission */}
        <View style={styles.infoCard}>
          <View style={styles.infoCardHeader}>
            <Icon name="flag-outline" size={24} color="#4EC3D6" style={styles.infoCardIcon} />
            <Typography variant="h2" style={styles.infoCardTitle}>
              Mission
            </Typography>
          </View>

          <Typography variant="p" style={styles.infoCardBody}>
            To provide timely and accurate media integrity services, ensuring the public has access to verified information, combating information disorder and strengthening informed decision-making in South Sudan and beyond.
          </Typography>
        </View>

        {/* Vision */}
        <View style={styles.infoCard}>
          <View style={styles.infoCardHeader}>
            <Icon name="eye-outline" size={24} color="#4EC3D6" style={styles.infoCardIcon} />
            <Typography variant="h2" style={styles.infoCardTitle}>
              Vision
            </Typography>
          </View>

          <Typography variant="p" style={styles.infoCardBody}>
            To be the leading authority in media integrity, fostering a well-informed society where truth prevails over misinformation.
          </Typography>
        </View>

           {/* Who We Are Card */}
        <View style={styles.whoWeAreCard}>
          <View style={styles.whoWeAreHeader}>
            <Icon name="people-outline" size={28} color="#19B6C9" style={styles.whoWeAreIcon} />
            <Typography variant="h2" style={styles.whoWeAreTitle}>
              Who We Are
            </Typography>
          </View>
          <Typography variant="p" style={styles.whoWeAreBody}>
            The ClarityDesk is managed under the Excellence Foundation for South Sudan (EFSS), a registered national NGO (NNGO).
          </Typography>

          <Typography variant="h3" style={styles.sectionSubTitle}>
            GOVERNANCE
          </Typography>
          <View style={styles.governanceList}>
            <View style={styles.governanceItem}>
              <Typography variant="h3" style={styles.governanceName}>
                Emmanuel Bida Thomas
              </Typography>
              <Typography variant="p" style={styles.governanceRole}>
                Project Director & Chief Editor
              </Typography>
            </View>
            <View style={styles.governanceItem}>
              <Typography variant="h3" style={styles.governanceName}>
                Jibi Moses Korsuk
              </Typography>
              <Typography variant="p" style={styles.governanceRole}>
                Project Manager & Managing Editor
              </Typography>
            </View>
          </View>

          <Typography variant="h3" style={styles.sectionSubTitle}>
            TEAM ROLES
          </Typography>
          <View style={styles.teamRolesDivider} />
          <View style={styles.teamRolesList}>
            {[
              'Chief Editor',
              'Managing Editor',
              'Digital Editor/Social Media Manager',
              'Editorial Assistant',
              'Fact-checker',
              'Solutions Journalist',
              'Data Journalist/Data Analyst',
              'Visual Storyteller/Graphics Designer',
            ].map((role, idx) => (
              <View key={role} style={styles.teamRoleTag}>
                <Typography variant="p" style={styles.teamRoleText}>{role}</Typography>
              </View>
            ))}
          </View>
        </View>


        {/* What We Do */}
        <View style={styles.whatWeDoCard}>
          <Typography variant="h2" style={styles.whatWeDoTitle}>
            What We Do
          </Typography>

          {[
            { icon: 'checkmark-circle-outline', label: 'Fact-checking & Verification' },
            { icon: 'shield-checkmark-outline', label: 'Solutions Journalism' },
            { icon: 'server-outline', label: 'Data Journalism' },
            { icon: 'eye-outline', label: 'Digital Media Monitoring' },
            { icon: 'people-outline', label: 'Media Mentorship & Training' },
            { icon: 'document-text-outline', label: 'Policy, Research & Advisory Support' },
          ].map((item, index) => (
            <View key={index} style={styles.whatWeDoItem}>
              <Icon name={item.icon} size={26} color="#4EC3D6" style={styles.whatWeDoIcon} />
              <Typography variant="p" style={styles.whatWeDoLabel}>
                {item.label}
              </Typography>
            </View>
          ))}
        </View>

        {/* Scope of Work Card */}
        <View style={styles.scopeCard}>
          <Typography variant="h2" color="#163D56" style={styles.scopeTitle}>
            Scope of Work
          </Typography>
          <View style={styles.scopeSection}>
            <View style={styles.scopeHeaderRow}>
              <Icon name="checkmark-circle-outline" size={22} color="#1FC77E" style={styles.scopeIcon} />
              <Typography variant="h3" style={styles.scopeHeaderFactCheck}>
                What We Fact-Check
              </Typography>
            </View>
            <View style={styles.scopeList}>
              <Typography variant="p" style={styles.scopeItem}>
                • Public statements (public figures, institutions, media)
              </Typography>
              <Typography variant="p" style={styles.scopeItem}>
                • Statistical/data claims
              </Typography>
              <Typography variant="p" style={styles.scopeItem}>
                • Viral or misleading social media claims
              </Typography>
              <Typography variant="p" style={styles.scopeItem}>
                • Claims that misrepresent context
              </Typography>
            </View>
          </View>
          <View style={styles.scopeSection}>
            <View style={styles.scopeHeaderRow}>
              <Icon name="close-circle-outline" size={22} color="#FF3B3B" style={styles.scopeIcon} />
              <Typography variant="h3" style={styles.scopeHeaderDont}>
                What We Don't
              </Typography>
            </View>
            <View style={styles.scopeList}>
              <Typography variant="p" style={styles.scopeItem}>
                • Personal opinions or anecdotes
              </Typography>
              <Typography variant="p" style={styles.scopeItem}>
                • Speculation or future predictions
              </Typography>
              <Typography variant="p" style={styles.scopeItem}>
                • Rumours/gossip without credible evidence
              </Typography>
              <Typography variant="p" style={styles.scopeItem}>
                • Issues beyond our ability to verify
              </Typography>
            </View>
          </View>
          <Typography variant="p" style={styles.scopeNote}>
            Acknowledgement & outcome updates: within 72 hours.
          </Typography>
        </View>

        {/* How to Submit a Claim Card */}
        <View style={styles.submitClaimCard}>
          <View style={styles.submitClaimHeader}>
            <Icon name="share-social-outline" size={28} color="#4EC3D6" style={styles.submitClaimIcon} />
            <Typography variant="h2" color="#fff" style={styles.submitClaimTitle}>
              How to Submit a Claim
            </Typography>
          </View>
          <View style={styles.submitClaimGrid}>
            <View style={styles.submitClaimBox}>
              <Icon name="chatbubble-outline" size={32} color="#4EC3D6" style={styles.submitClaimBoxIcon} />
              <Typography variant="p" color="#fff" style={styles.submitClaimBoxLabel}>
                Website Form
              </Typography>
            </View>
            <View style={styles.submitClaimBox}>
              <Icon name="share-social-outline" size={32} color="#4EC3D6" style={styles.submitClaimBoxIcon} />
              <Typography variant="p" color="#fff" style={styles.submitClaimBoxLabel}>
                Social DMs
              </Typography>
            </View>
            <View style={styles.submitClaimBox}>
              <Icon name="mail-outline" size={32} color="#4EC3D6" style={styles.submitClaimBoxIcon} />
              <Typography variant="p" color="#fff" style={styles.submitClaimBoxLabel}>
                Email
              </Typography>
            </View>
            <View style={styles.submitClaimBox}>
              <Icon name="chatbubble-outline" size={32} color="#4EC3D6" style={styles.submitClaimBoxIcon} />
              <Typography variant="p" color="#fff" style={styles.submitClaimBoxLabel}>
                WhatsApp
              </Typography>
            </View>
          </View>
          <View style={styles.submitClaimNoteBox}>
            <Typography variant="h3" style={styles.submitClaimNoteTitle}>
              Please include:
            </Typography>
            <Typography variant="p" style={styles.submitClaimNoteText}>
              The claim, where you saw/heard it, the source/context, and any links or media.
            </Typography>
          </View>
        </View>

        {/* Contact & Channels Card */}
        <View style={styles.contactCard}>
          <Typography variant="h2" style={styles.contactTitle}>
            Contact & Channels
          </Typography>
          <View style={styles.contactRow}>
            <Icon name="mail-outline" size={22} color="#22313F" style={styles.contactIcon} />
            <Typography variant="p" style={styles.contactText}>
              hi@claritydesk.org
            </Typography>
          </View>
          <View style={styles.contactRow}>
            <Icon name="chatbubble-ellipses-outline" size={22} color="#22313F" style={styles.contactIcon} />
            <Typography variant="p" style={styles.contactText}>
              +211 928 606 958
            </Typography>
          </View>
          <View style={styles.contactDivider} />
          <Typography variant="h3" style={styles.findUsLabel}>
            Find us on
          </Typography>
          <View style={styles.socialGrid}>
            {[
              'Medium', 'YouTube', 'X', 'Facebook',
              'Instagram', 'LinkedIn', 'Telegram',
              'WhatsApp Channel', 'Linktree'
            ].map((label, idx) => (
              <View key={label} style={styles.socialTag}>
                <Typography variant="p" style={styles.socialTagText}>{label}</Typography>
              </View>
            ))}
          </View>
        </View>
        <Footer />
      </ScrollView>

      <TouchableOpacity
  style={styles.floatingFab}
  onPress={openWhatsApp}
  activeOpacity={0.8}
>
  <Icon name="logo-whatsapp" size={28} color="#fff" />
</TouchableOpacity>

      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />

    </View>
  );
};


const styles = StyleSheet.create({
  screenBg: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerContainer: {
    backgroundColor: '#0B274A',
    borderBottomLeftRadius: 48,
    borderBottomRightRadius: 48,
    paddingBottom: 56,
    paddingTop: 48,
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 18,
    minHeight: 260,
    width: '100%',
  },
  headerContent: {
    alignItems: 'center',
    zIndex: 2,
  },

  title: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '500',
  },
  bgCircleLeft: {
    position: 'absolute',
    left: -80,
    bottom: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#163D56',
    opacity: 0.3,
    zIndex: 1,
  },
  bgCircleRight: {
    position: 'absolute',
    right: -70,
    top: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#163D56',
    opacity: 0.3,
    zIndex: 1,
  },
  cardContainer: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: 10,
    padding: 20,
    paddingBottom: 56,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    position: 'relative',
    minHeight: 200,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  cardBody: {
    fontSize: 16,
    marginBottom: 18,
    lineHeight: 22,
  },
  cardSource: {
    fontSize: 14,
    marginBottom: 0,
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 14,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#25D366',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    position: 'relative',
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoCardIcon: {
    marginRight: 8,
  },
  infoCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  infoCardBody: {
    fontSize: 16,
    color: '#22313F',
    lineHeight: 22,
  },
  whatWeDoCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  whatWeDoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  whatWeDoList: {
    // No extra styling needed, just a container
  },
  whatWeDoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F6FAFC',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  whatWeDoIcon: {
    marginRight: 14,
  },
  whatWeDoLabel: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#163D56',
  },
  objectivesCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  objectivesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  objectivesIcon: {
    marginRight: 8,
  },
  objectivesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  objectivesList: {
    marginTop: 4,
  },
  objectiveItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  objectiveBullet: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4EC3D6',
    marginTop: 8,
    marginRight: 12,
  },
  objectiveText: {
    fontSize: 16,
    color: '#3A4A5D',
    flex: 1,
    lineHeight: 24,
  },
  whoWeAreCard: {
    backgroundColor: '#fff',
    borderRadius: 22,
    marginHorizontal: 16,
    marginTop: 18,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.09,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  whoWeAreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  whoWeAreIcon: {
    marginRight: 10,
  },
  whoWeAreTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#163D56',
  },
  whoWeAreBody: {
    fontSize: 16,
    color: '#22313F',
    marginBottom: 18,
    lineHeight: 22,
  },
  sectionSubTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#163D56',
    marginTop: 18,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  governanceList: {
    marginBottom: 8,
  },
  governanceItem: {
    backgroundColor: '#F6FAFC',
    borderRadius: 14,
    borderLeftWidth: 3,
    borderLeftColor: '#19B6C9',
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  governanceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#22313F',
    marginBottom: 2,
  },
  governanceRole: {
    fontSize: 15,
    color: '#7B8A99',
    fontWeight: '500',
  },
  teamRolesDivider: {
    height: 1,
    backgroundColor: '#F0F4F8',
    marginVertical: 14,
    width: '100%',
  },
  teamRolesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 0,
  },
  teamRoleTag: {
    backgroundColor: '#F6FAFC',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  teamRoleText: {
    fontSize: 15,
    color: '#22313F',
    fontWeight: 'bold',
  },
  scopeCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  scopeTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 18,
    color: '#163D56',
  },
  scopeSection: {
    marginBottom: 18,
  },
  scopeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  scopeIcon: {
    marginRight: 8,
  },
  scopeHeaderFactCheck: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1FC77E',
  },
  scopeHeaderDont: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FF3B3B',
  },
  scopeList: {
    marginLeft: 8,
    marginBottom: 4,
    borderLeftWidth: 2,
    borderLeftColor: '#F0F4F8',
    paddingLeft: 12,
  },
  scopeItem: {
    fontSize: 16,
    color: '#3A4A5D',
    marginBottom: 6,
    lineHeight: 24,
  },
  scopeNote: {
    fontSize: 14,
    color: '#7B8A99',
    marginTop: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  submitClaimCard: {
    backgroundColor: '#0B274A',
    borderRadius: 24,
    marginHorizontal: 16,
    marginTop: 18,
    padding: 22,
    shadowColor: '#000',
    shadowOpacity: 0.09,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  submitClaimHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },
  submitClaimIcon: {
    marginRight: 10,
  },
  submitClaimTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  submitClaimGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  submitClaimBox: {
    width: '47%',
    backgroundColor: '#163D56',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    marginBottom: 16,
  },
  submitClaimBoxIcon: {
    marginBottom: 10,
  },
  submitClaimBoxLabel: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  submitClaimNoteBox: {
    backgroundColor: '#163D56',
    borderRadius: 12,
    padding: 16,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#24405C',
  },
  submitClaimNoteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4EC3D6',
    marginBottom: 4,
  },
  submitClaimNoteText: {
    fontSize: 16,
    color: '#fff',
    lineHeight: 22,
  },
  contactCard: {
    backgroundColor: '#fff',
    borderRadius: 22,
    marginHorizontal: 16,
    marginTop: 18,
    padding: 24,
    paddingBottom: 44,
    shadowColor: '#000',
    shadowOpacity: 0.09,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
    position: 'relative',
    marginBottom: 32, // Add margin to give space at the bottom
  },
  contactTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#163D56',
    textAlign: 'center',
    marginBottom: 18,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    justifyContent: 'center',
  },
  contactIcon: {
    marginRight: 10,
  },
  contactText: {
    fontSize: 17,
    color: '#22313F',
    fontWeight: '500',
  },
  contactDivider: {
    height: 1,
    backgroundColor: '#F0F4F8',
    marginVertical: 18,
    width: '100%',
  },
  findUsLabel: {
    fontSize: 15,
    color: '#7B8A99',
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '500',
  },
  socialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  socialTag: {
    backgroundColor: '#F6FAFC',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    margin: 4,
  },
  socialTagText: {
    fontSize: 15,
    color: '#22313F',
    fontWeight: 'bold',
  },
  contactFab: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    backgroundColor: '#25D366',
    borderRadius: 28,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  floatingFab: {
  position: 'absolute',
  right: 20,
  bottom: 20,
  width: 60,
  height: 60,
  borderRadius: 30,
  backgroundColor: '#25D366',
  alignItems: 'center',
  justifyContent: 'center',
  elevation: 8,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.3,
  shadowRadius: 6,
},

});
