import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Animated, 
  TouchableOpacity, 
  Dimensions, 
  Share, 
  Alert,
  Platform
} from 'react-native';
import { Stack } from 'expo-router';
import { Sparkles, Heart, Briefcase } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';
import { horoscopeAPI } from '@/src/services/api';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", 
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
];
const PERIODS = ["Daily", "Weekly", "Monthly"];

const SIGN_INFO: any = {
  aries: { element: "Fire", ruling: "Mars" },
  taurus: { element: "Earth", ruling: "Venus" },
  gemini: { element: "Air", ruling: "Mercury" },
  cancer: { element: "Water", ruling: "Moon" },
  leo: { element: "Fire", ruling: "Sun" },
  virgo: { element: "Earth", ruling: "Mercury" },
  libra: { element: "Air", ruling: "Venus" },
  scorpio: { element: "Water", ruling: "Pluto" },
  sagittarius: { element: "Fire", ruling: "Jupiter" },
  capricorn: { element: "Earth", ruling: "Saturn" },
  aquarius: { element: "Air", ruling: "Uranus" },
  pisces: { element: "Water", ruling: "Neptune" },
};

const HoroscopeScreen = () => {
  const [selectedSign, setSelectedSign] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("Daily");
  const [horoscopeData, setHoroscopeData] = useState<any>(null);
  const [loadingHoroscope, setLoadingHoroscope] = useState(false);
  const [horoscopeError, setHoroscopeError] = useState("");
  const scrollY = useRef(new Animated.Value(0)).current;

  const signInfo = selectedSign ? SIGN_INFO[selectedSign.toLowerCase()] : null;

  useEffect(() => {
    const loadHoroscope = async () => {
      if (!selectedSign) {
        setHoroscopeData(null);
        setHoroscopeError("");
        return;
      }

      setLoadingHoroscope(true);
      setHoroscopeError("");
      setHoroscopeData(null);

      try {
        const sign = selectedSign.toLowerCase();
        let result: any;

        if (selectedPeriod === 'Daily') {
          result = await horoscopeAPI.getDaily(sign);
        } else if (selectedPeriod === 'Weekly') {
          result = await horoscopeAPI.getWeekly(sign);
        } else {
          result = await horoscopeAPI.getMonthly(sign);
        }

        setHoroscopeData(result?.data || null);
      } catch (error: any) {
        setHoroscopeError(error.message || 'Unable to load horoscope.');
      } finally {
        setLoadingHoroscope(false);
      }
    };

    loadHoroscope();
  }, [selectedSign, selectedPeriod]);

  const reading = horoscopeData;
  const horoscopeText = reading?.horoscope || reading?.overall || 'No horoscope text available yet.';
  const loveText = reading?.love || reading?.loveMessage || null;
  const careerText = reading?.career || reading?.careerMessage || null;
  const luckyNumber = reading?.lucky_number ?? reading?.luckyNumber ?? null;
  const luckyColor = reading?.lucky_color ?? reading?.luckyColor ?? null;
  const showExtras = !!(loveText || careerText || luckyNumber || luckyColor);

  const onShare = async () => {
    if (!reading) return;
    try {
      const message = `✨ My ${selectedSign} ${selectedPeriod} Horoscope:\n\n${horoscopeText}\n\nCheck yours on the Cosmic App! 🌌`;
      await Share.share({ message });
    } catch (error: any) {
      Alert.alert(error.message);
    }
  };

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
            
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>CELESTIAL GUIDANCE</Text>
              </View>
              <Text style={styles.title}>ZODIAC <Text style={styles.italic}>HOROSCOPE</Text></Text>
              <Text style={styles.subtitle}>
                Select your zodiac sign to reveal what the stars have aligned for your journey.
              </Text>
            </View>

            {/* Zodiac Grid */}
            <View style={styles.zodiacGrid}>
              {SIGNS.map((sign) => (
                <TouchableOpacity 
                  key={sign} 
                  onPress={() => setSelectedSign(sign)}
                  style={[styles.signButton, selectedSign === sign && styles.signButtonActive]}
                >
                  <Text style={[styles.signText, selectedSign === sign && styles.signTextActive]}>
                    {sign}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Period Selector */}
            <View style={styles.periodRow}>
              {PERIODS.map((p) => (
                <TouchableOpacity 
                  key={p} 
                  onPress={() => setSelectedPeriod(p)}
                  style={[styles.periodButton, selectedPeriod === p && styles.periodButtonActive]}
                >
                  <Text style={styles.periodText}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Results Box */}
            <View style={styles.resultsCard}>
              <View style={styles.readingHeader}>
                <View style={styles.headerLeftGroup}>
                  <Sparkles size={isMobile ? 24 : 32} color="#A855F7" />
                  <View style={{ marginLeft: isMobile ? 12 : 20 }}>
                    <Text style={styles.readingTitle}>{selectedSign || 'Choose a sign'}</Text>
                    <Text style={styles.readingMeta}>
                      {selectedSign ? `${signInfo?.element} • ${signInfo?.ruling}` : 'Daily, weekly, or monthly guidance'}
                    </Text>
                  </View>
                </View>

                {reading && (
                  <TouchableOpacity onPress={onShare} style={styles.shareButton}>
                    <Text style={styles.shareText}>{isMobile ? "✨" : "Share ✨"}</Text>
                  </TouchableOpacity>
                )}
              </View>

              {loadingHoroscope ? (
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Loading your reading</Text>
                  <Text style={styles.bodyText}>Please wait while we fetch your horoscope from the stars.</Text>
                </View>
              ) : horoscopeError ? (
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Unable to load horoscope</Text>
                  <Text style={styles.bodyText}>{horoscopeError}</Text>
                </View>
              ) : reading ? (
                <>
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Your Horoscope</Text>
                    <Text style={styles.bodyText}>{horoscopeText}</Text>
                  </View>

                  {showExtras && (
                    <>
                      <View style={styles.grid}>
                        {loveText ? <InfoBox icon={<Heart size={20} color="#F472B6"/>} title="Love" text={loveText} colors={['rgba(244,114,182,0.05)', 'rgba(239,68,68,0.05)']} /> : null}
                        {careerText ? <InfoBox icon={<Briefcase size={20} color="#60A5FA"/>} title="Career" text={careerText} colors={['rgba(96,165,250,0.05)', 'rgba(168,85,247,0.05)']} /> : null}
                      </View>

                      {(luckyNumber || luckyColor) && (
                        <View style={styles.luckyRow}>
                          <View style={styles.luckyItem}>
                            <Text style={styles.luckyLabel}>Number</Text>
                            <Text style={styles.luckyVal}>{luckyNumber}</Text>
                          </View>
                          <View style={styles.luckyItem}>
                            <Text style={styles.luckyLabel}>Color</Text>
                            <View style={styles.colorRow}>
                              <View style={[styles.colorChip, { backgroundColor: getLuckyColorCode(luckyColor) }]} />
                              <Text style={styles.colorName}>{luckyColor}</Text>
                            </View>
                          </View>
                        </View>
                      )}
                    </>
                  )}
                </>
              ) : (
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>No horoscope selected yet</Text>
                  <Text style={styles.bodyText}>Tap a sign and choose Daily, Weekly, or Monthly to view your live horoscope.</Text>
                </View>
              )}

              <View style={styles.bottomPadding} />
            </View>
          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

const InfoBox = ({ icon, title, text, colors }: any) => (
  <LinearGradient colors={colors} style={styles.infoBox}>
    <View style={styles.infoTitleRow}>
      {icon}
      <Text style={styles.infoTitle}>{title}</Text>
    </View>
    <Text style={styles.infoText}>{text}</Text>
  </LinearGradient>
);

const getLuckyColorCode = (colorName: string): string => {
  const colorMap: { [key: string]: string } = {
    "Red": "#FF0000", "Orange": "#FFA500", "Scarlet": "#FF2400", "Green": "#00AA00", "Emerald": "#50C878", "Jade": "#00A86B", "Yellow": "#FFDD00", "Gold": "#FFD700", "Silver": "#C0C0C0", "White": "#FFFFFF", "Pearl": "#FDEEF4", "Blue": "#0000FF", "Azure": "#007FFF", "Indigo": "#4B0082", "Black": "#000000", "Maroon": "#800000", "Purple": "#800080", "Violet": "#8B00FF", "Lavender": "#E6E6FA", "Brown": "#A52A2A", "Gray": "#808080", "Cyan": "#00FFFF", "Electric Blue": "#00D9FF", "Turquoise": "#40E0D0", "Sea Green": "#2E8B57", "Aquamarine": "#7FFFD4"
  };
  return colorMap[colorName] || "#A855F7";
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  scrollContent: { flexGrow: 1 },
  main: { 
    paddingTop: Platform.OS === 'ios' ? 120 : 100, 
    paddingHorizontal: isMobile ? 20 : '15%', 
    paddingBottom: 60 
  },
  header: { alignItems: 'center', marginBottom: isMobile ? 30 : 50 },
  badge: { 
    borderWidth: 1, borderColor: 'rgba(168, 85, 247, 0.4)', 
    backgroundColor: 'rgba(168, 85, 247, 0.1)', paddingHorizontal: 12, 
    paddingVertical: 6, borderRadius: 30, marginBottom: 16 
  },
  badgeText: { color: '#A855F7', fontSize: 10, letterSpacing: 2, fontWeight: '900' },
  title: { fontSize: isMobile ? 32 : 60, color: '#fff', fontWeight: '900', letterSpacing: -1, textTransform: 'uppercase', textAlign: 'center' },
  italic: { fontStyle: 'italic', color: '#A855F7', fontWeight: '200' },
  subtitle: { color: '#94a3b8', textAlign: 'center', fontSize: isMobile ? 14 : 18, lineHeight: isMobile ? 22 : 28, marginTop: 10, maxWidth: '90%' },

  zodiacGrid: { 
    flexDirection: 'row', flexWrap: 'wrap', 
    justifyContent: 'center', gap: 10, marginBottom: 30 
  },
  signButton: { 
    width: isMobile ? '30%' : '22%', 
    paddingVertical: isMobile ? 15 : 20, 
    backgroundColor: 'rgba(255,255,255,0.03)', 
    borderRadius: 20, alignItems: 'center', 
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' 
  },
  signButtonActive: { backgroundColor: 'rgba(168, 85, 247, 0.15)', borderColor: '#A855F7' },
  signText: { color: '#94a3b8', fontSize: isMobile ? 12 : 16, fontWeight: '600' },
  signTextActive: { color: '#fff', fontWeight: '900' },

  periodRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 40 },
  periodButton: { 
    paddingHorizontal: isMobile ? 20 : 35, 
    paddingVertical: 10, borderRadius: 35, 
    borderWidth: 1, borderColor: '#A855F7' 
  },
  periodButtonActive: { backgroundColor: '#A855F7' },
  periodText: { color: '#fff', fontWeight: '900', fontSize: isMobile ? 14 : 16 },

  resultsCard: { 
    backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: isMobile ? 30 : 45, 
    padding: isMobile ? 20 : 40, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' 
  },
  readingHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 30 },
  headerLeftGroup: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  readingTitle: { color: '#fff', fontSize: isMobile ? 20 : 32, fontWeight: '900' },
  readingMeta: { color: 'rgba(255,255,255,0.4)', fontSize: isMobile ? 12 : 16, marginTop: 4 },
  shareButton: { 
    backgroundColor: 'rgba(168, 85, 247, 0.1)', paddingHorizontal: 15, 
    paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(168, 85, 247, 0.3)' 
  },
  shareText: { color: '#A855F7', fontSize: 14, fontWeight: 'bold' },

  section: { marginBottom: 25 },
  sectionLabel: { color: '#F472B6', fontWeight: '900', fontSize: 14, marginBottom: 8, textTransform: 'uppercase' },
  bodyText: { color: '#94a3b8', fontSize: isMobile ? 16 : 20, lineHeight: isMobile ? 24 : 32 },

  grid: { gap: 15, marginBottom: 25 },
  infoBox: { padding: isMobile ? 20 : 30, borderRadius: 25, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  infoTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  infoTitle: { color: '#fff', fontWeight: '800', fontSize: 16 },
  infoText: { color: '#94a3b8', fontSize: isMobile ? 14 : 18, lineHeight: 22 },

  luckyRow: { 
    flexDirection: 'row', justifyContent: 'space-between',
    padding: isMobile ? 20 : 35, backgroundColor: 'rgba(168, 85, 247, 0.05)', borderRadius: 25 
  },
  luckyItem: { flex: 1 },
  luckyLabel: { color: '#A855F7', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', marginBottom: 5 },
  luckyVal: { color: '#F472B6', fontSize: isMobile ? 36 : 56, fontWeight: '900' },
  colorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  colorChip: { width: 30, height: 30, borderRadius: 8 },
  colorName: { color: '#fff', fontWeight: '700', fontSize: isMobile ? 16 : 20 },
  bottomPadding: { height: 10 }
});

export default HoroscopeScreen;