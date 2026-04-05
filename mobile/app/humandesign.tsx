import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Dimensions,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Stack } from 'expo-router';
import { ShieldCheck, Zap, Activity, Fingerprint } from 'lucide-react-native';

import { useAuth } from '@/src/contexts/AuthContext';
import { hdAPI } from '@/src/services/api';
import HumanDesignChart from '@/src/components/HumanDesignChart';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const HumanDesign = () => {
  const { user } = useAuth();
  const [hdData, setHdData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchHumanDesign = async () => {
      try {
        setLoading(true);
        let body = {};
        if (user?.birth?.date) {
          body = {
            birthDateISO: new Date(Date.UTC(
              user.birth.year, user.birth.month - 1, user.birth.date,
              user.birth.hour || 0, user.birth.minute || 0
            )).toISOString(),
            year: user.birth.year,
            month: user.birth.month,
            date: user.birth.date,
            hour: user.birth.hour || 0,
            minute: user.birth.minute || 0,
            latitude: user.birth.latitude || 0,
            longitude: user.birth.longitude || 0,
            timezone: user.birth.timezone || 0,
            place: user.birth.place || ''
          };
        }
        const response = await hdAPI.generateHumanDesign(body);
        if (response) setHdData(response);
      } catch (err) {
        console.error('API Error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHumanDesign();
  }, [user]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        <PageWrapper>
          <View style={styles.main}>
            
            <View style={styles.header}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>BIOLOGICAL ARCHITECTURE</Text>
              </View>
              <Text style={styles.title}>THE <Text style={styles.italic}>BODYGRAPH</Text></Text>
              <Text style={styles.subtitle}>
                Your genetic blueprint is a precise technical map of your soul’s differentiation.
              </Text>
            </View>

            <View style={styles.chartWrapper}>
              {loading ? (
                <View style={styles.loader}>
                  <ActivityIndicator size="large" color="#22d3ee" />
                  <Text style={styles.loadingText}>CALCULATING GEOMETRY...</Text>
                </View>
              ) : (
                <View style={styles.chartInner}>
                   <HumanDesignChart hdData={hdData} />
                </View>
              )}
            </View>

            {/* Removed the strict hdData check so cards show even if data is still loading/null */}
            <View style={styles.grid}>
              <View style={styles.profileCard}>
                <View style={styles.cardHeaderRow}>
                  <Fingerprint color="#22d3ee" size={isMobile ? 22 : 32} />
                  <Text style={styles.profileLabel}>DESIGN PROFILE</Text>
                </View>
                <Text style={styles.profileValue}>{hdData?.profile || "— / —"}</Text>
                <Text style={styles.profileDesc}>
                  Your profile represents the costumed role you play in the grand theater of life.
                </Text>
              </View>

              <GlassCard
                icon={<Zap color="#22d3ee" size={isMobile ? 18 : 24} />}
                title="DECISION STRATEGY"
                subtitle={hdData?.strategy || "PENDING"}
                content="The mechanical method your body uses to navigate without resistance."
              />

              <GlassCard
                icon={<ShieldCheck color="#22d3ee" size={isMobile ? 18 : 24} />}
                title="INNER AUTHORITY"
                subtitle={hdData?.authority || "PENDING"}
                content="Your unique biological intelligence center for making aligned decisions."
              />

              <GlassCard
                icon={<Activity color="#22d3ee" size={isMobile ? 18 : 24} />}
                title="LIFE THEME"
                subtitle={hdData?.incarnationCross?.split('(')[0] || "THE CROSS OF LIFE"}
                content="The overarching purpose and frequency your design is here to fulfill."
              />
              
              {/* Added Margin Bottom After the last card */}
              <View style={styles.bottomSpacer} />
            </View>
          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

const GlassCard = ({ icon, title, subtitle, content }: any) => (
  <View style={styles.card}>
    <View style={styles.cardHeaderRow}>
      {icon}
      <Text style={styles.cardLabel}>{title}</Text>
    </View>
    <Text style={styles.cardSubtitle}>{subtitle?.toUpperCase()}</Text>
    <Text style={styles.cardContent}>{content}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  scrollContent: { flexGrow: 1 },
  main: { 
    paddingTop: Platform.OS === 'ios' ? 120 : 100, 
    paddingHorizontal: isMobile ? 20 : '15%',
  },
  header: { alignItems: 'center', marginBottom: isMobile ? 30 : 60 },
  badge: { 
    borderWidth: 1, borderColor: 'rgba(34, 211, 238, 0.4)', 
    backgroundColor: 'rgba(34, 211, 238, 0.1)', paddingHorizontal: 12, 
    paddingVertical: 6, borderRadius: 30, marginBottom: 16 
  },
  badgeText: { color: '#22d3ee', fontSize: 10, letterSpacing: 2, fontWeight: '900' },
  title: { fontSize: isMobile ? 36 : 64, color: '#fff', fontWeight: '900', textAlign: 'center' },
  italic: { fontStyle: 'italic', color: '#22d3ee', fontWeight: '200' },
  subtitle: { color: '#94a3b8', textAlign: 'center', fontSize: 14, marginTop: 10 },
  chartWrapper: {
    backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 24,
    padding: isMobile ? 15 : 40, marginBottom: 25,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
    minHeight: isMobile ? 320 : 500, justifyContent: 'center',
  },
  chartInner: { width: '100%', height: isMobile ? 280 : 450 },
  loader: { alignItems: 'center' },
  loadingText: { color: '#22d3ee', marginTop: 15, fontWeight: '900', fontSize: 10 },
  grid: { gap: 15, width: '100%' },
  card: { 
    backgroundColor: 'rgba(255,255,255,0.03)', padding: 20, 
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' 
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 15 },
  cardLabel: { color: '#64748b', fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  cardSubtitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 8 },
  cardContent: { color: '#94a3b8', fontSize: 13, lineHeight: 20 },
  profileCard: {
    backgroundColor: 'rgba(34, 211, 238, 0.05)', padding: 20,
    borderRadius: 24, borderWidth: 1, borderColor: 'rgba(34, 211, 238, 0.2)',
  },
  profileLabel: { color: '#22d3ee', fontSize: 11, fontWeight: '900', letterSpacing: 3 },
  profileValue: { fontSize: isMobile ? 42 : 82, color: '#fff', fontWeight: '900', marginBottom: 10 },
  profileDesc: { color: '#94a3b8', fontSize: 14, lineHeight: 24 },
  bottomSpacer: { height: 40 }
});

export default HumanDesign;