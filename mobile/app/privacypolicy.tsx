import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Linking,
  TouchableOpacity,
  Platform,
  StatusBar,
  Dimensions,
} from 'react-native';
import { Stack } from 'expo-router';
import { 
  ShieldCheck, 
  Lock, 
  EyeOff, 
  Database, 
  Globe, 
  Bell, 
  ChevronRight 
} from 'lucide-react-native';

// Components
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const PrivacyPolicy = () => {
  const scrollY = useRef(new Animated.Value(0)).current;

  const policySections = [
    {
      icon: <Database size={isMobile ? 20 : 24} color="#a855f7" />,
      title: "Data Collection",
      content: "To provide accurate astrological readings, we collect birth data including date, exact time, and location of birth. This is used solely for generating your celestial charts."
    },
    {
      icon: <Lock size={isMobile ? 20 : 24} color="#a855f7" />,
      title: "Security & Encryption",
      content: "Your personal details are encrypted using industry-standard protocols. We store your cosmic profile in secure, partitioned databases."
    },
    {
      icon: <EyeOff size={isMobile ? 20 : 24} color="#a855f7" />,
      title: "Third-Party Disclosure",
      content: "We do not sell or trade your personally identifiable information. Trusted partners assist us under strict confidentiality agreements."
    },
    {
      icon: <Globe size={isMobile ? 20 : 24} color="#a855f7" />,
      title: "Cookies & Tracking",
      content: "Hora uses local storage to remember your birth chart settings, ensuring a seamless experience across sessions."
    }
  ];

  return (
    <View style={styles.mainContainer}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />
      <Navbar scrollY={scrollY} />

      <PageWrapper>
        <Animated.ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <ShieldCheck size={isMobile ? 28 : 32} color="#a855f7" />
            </View>
            <Text style={styles.title}>Privacy Policy</Text>
            <Text style={styles.lastUpdated}>LAST UPDATED: OCTOBER 2023</Text>
          </View>

          {/* Intro Card */}
          <View style={styles.introCard}>
            <Text style={styles.introText}>
              "At Hora, we believe your spiritual journey is private. This policy outlines our commitment to protecting the cosmic data you entrust to us."
            </Text>
          </View>

          {/* Policy List */}
          <View style={styles.sectionList}>
            {policySections.map((section, idx) => (
              <View key={idx} style={styles.policyCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.iconWrapper}>{section.icon}</View>
                  <Text style={styles.cardTitle}>{section.title}</Text>
                </View>
                <Text style={styles.cardContent}>{section.content}</Text>
              </View>
            ))}
          </View>

          {/* Footer Details */}
          <View style={styles.footerDetails}>
            <View style={styles.detailSection}>
              <View style={styles.detailHeader}>
                <Bell size={16} color="rgba(255,255,255,0.6)" />
                <Text style={styles.detailTitle}>Changes to this Policy</Text>
              </View>
              <Text style={styles.detailText}>
                We reserve the right to update this policy as we refine our technology. Users will be notified of significant changes via the app.
              </Text>
            </View>
          </View>
        </Animated.ScrollView>
      </PageWrapper>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#050505' },
  scrollContent: { 
    // Key responsive change: dynamic horizontal padding
    paddingHorizontal: isMobile ? 20 : '20%',
    paddingTop: Platform.OS === 'ios' ? 140 : 120, 
    paddingBottom: 80 
  },
  
  // Header
  header: { alignItems: 'center', marginBottom: isMobile ? 30 : 50 },
  iconCircle: {
    width: isMobile ? 60 : 70,
    height: isMobile ? 60 : 70,
    borderRadius: 35,
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: { fontSize: isMobile ? 32 : 42, fontWeight: '900', color: '#ffffff', textAlign: 'center', letterSpacing: -1 },
  lastUpdated: { fontSize: 9, color: 'rgba(255,255,255,0.4)', letterSpacing: 2.5, marginTop: 12, fontWeight: '700' },

  // Intro
  introCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: isMobile ? 24 : 32,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 30,
  },
  introText: { color: 'rgba(255,255,255,0.5)', fontSize: isMobile ? 15 : 17, fontStyle: 'italic', lineHeight: isMobile ? 24 : 28, textAlign: 'center' },

  // Cards
  sectionList: { gap: 16, marginBottom: 40 },
  policyCard: {
    backgroundColor: 'rgba(255,255,255,0.01)',
    padding: isMobile ? 20 : 28,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconWrapper: {
    width: isMobile ? 36 : 44,
    height: isMobile ? 36 : 44,
    borderRadius: 12,
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardTitle: { fontSize: isMobile ? 18 : 20, fontWeight: '700', color: '#ffffff' },
  cardContent: { fontSize: 14, color: 'rgba(255,255,255,0.4)', lineHeight: 22 },

  // Footer Details
  footerDetails: {
    paddingLeft: isMobile ? 16 : 24,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(168, 85, 247, 0.2)',
    gap: 28,
    marginTop: 10,
  },
  detailSection: { gap: 8 },
  detailHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  detailTitle: { fontSize: 16, fontWeight: '700', color: 'rgba(255,255,255,0.9)' },
  detailText: { fontSize: 13, color: 'rgba(255,255,255,0.4)', lineHeight: 20 },
  emailContainer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  emailText: { color: '#a855f7', fontSize: 14, fontWeight: '600' },
});

export default PrivacyPolicy;