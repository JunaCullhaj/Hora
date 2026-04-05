import React, { useState, useRef } from 'react';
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

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", 
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
];
const PERIODS = ["Daily", "Monthly", "Yearly"];

// ... HOROSCOPE_DATA remains the same as your previous code ...
const HOROSCOPE_DATA: any = {
  aries: { element: "Fire", ruling: "Mars", Daily: { overall: "Today brings new opportunities.", love: "Romance is in the air.", career: "Success awaits in your projects.", luckyNumber: 7, luckyColor: "Red" }, Monthly: { overall: "This month promises growth.", love: "Relationships deepen.", career: "Career advancement possible.", luckyNumber: 3, luckyColor: "Orange" }, Yearly: { overall: "A year of transformation.", love: "Love flourishes.", career: "Major achievements ahead.", luckyNumber: 1, luckyColor: "Scarlet" } },
  taurus: { element: "Earth", ruling: "Venus", Daily: { overall: "Stability is your strength.", love: "Loyalty deepens bonds.", career: "Hard work pays off.", luckyNumber: 6, luckyColor: "Green" }, Monthly: { overall: "Steady progress continues.", love: "Comfort in relationships.", career: "Financial gains likely.", luckyNumber: 2, luckyColor: "Emerald" }, Yearly: { overall: "Prosperity and abundance.", love: "Long-lasting happiness.", career: "Wealth accumulation.", luckyNumber: 5, luckyColor: "Jade" } },
  gemini: { element: "Air", ruling: "Mercury", Daily: { overall: "Communication flows easily.", love: "Share your thoughts.", career: "Networking brings success.", luckyNumber: 5, luckyColor: "Yellow" }, Monthly: { overall: "Ideas come alive.", love: "Connections strengthen.", career: "Creative projects thrive.", luckyNumber: 7, luckyColor: "Gold" }, Yearly: { overall: "A year of exploration.", love: "New adventures together.", career: "Innovation prevails.", luckyNumber: 3, luckyColor: "Silver" } },
  cancer: { element: "Water", ruling: "Moon", Daily: { overall: "Emotions guide your path.", love: "Family bonds strengthen.", career: "Intuition leads success.", luckyNumber: 2, luckyColor: "Silver" }, Monthly: { overall: "Home feels sacred.", love: "Nurturing relationships.", career: "Emotional intelligence wins.", luckyNumber: 4, luckyColor: "White" }, Yearly: { overall: "Security and peace.", love: "Deep connections form.", career: "Emotional balance thrives.", luckyNumber: 7, luckyColor: "Pearl" } },
  leo: { element: "Fire", ruling: "Sun", Daily: { overall: "Your light shines bright.", love: "Romance is passionate.", career: "Leadership recognized.", luckyNumber: 1, luckyColor: "Gold" }, Monthly: { overall: "Spotlight on you.", love: "Love is bold.", career: "Success is assured.", luckyNumber: 9, luckyColor: "Orange" }, Yearly: { overall: "A year of glory.", love: "Passionate connections.", career: "Triumph assured.", luckyNumber: 5, luckyColor: "Golden" } },
  virgo: { element: "Earth", ruling: "Mercury", Daily: { overall: "Details matter today.", love: "Thoughtful gestures count.", career: "Precision wins.", luckyNumber: 5, luckyColor: "Green" }, Monthly: { overall: "Organization brings peace.", love: "Care deepens bonds.", career: "Excellence achieved.", luckyNumber: 3, luckyColor: "Jade" }, Yearly: { overall: "Perfection sought.", love: "Meaningful partnerships.", career: "Mastery attained.", luckyNumber: 6, luckyColor: "Olive" } },
  libra: { element: "Air", ruling: "Venus", Daily: { overall: "Balance is key.", love: "Harmony in relationships.", career: "Diplomacy works.", luckyNumber: 6, luckyColor: "Blue" }, Monthly: { overall: "Peace prevails.", love: "Romance blooms.", career: "Partnerships succeed.", luckyNumber: 9, luckyColor: "Azure" }, Yearly: { overall: "Year of balance.", love: "Love flourishes equally.", career: "Fair success.", luckyNumber: 7, luckyColor: "Indigo" } },
  scorpio: { element: "Water", ruling: "Pluto", Daily: { overall: "Power lies within.", love: "Passion ignites.", career: "Transformation begins.", luckyNumber: 8, luckyColor: "Red" }, Monthly: { overall: "Mysteries unfold.", love: "Intensity deepens.", career: "Hidden gains revealed.", luckyNumber: 4, luckyColor: "Black" }, Yearly: { overall: "Year of rebirth.", love: "Profound connections.", career: "Powerful achievements.", luckyNumber: 2, luckyColor: "Maroon" } },
  sagittarius: { element: "Fire", ruling: "Jupiter", Daily: { overall: "Adventure awaits.", love: "Excitement in romance.", career: "Growth opportunities.", luckyNumber: 9, luckyColor: "Purple" }, Monthly: { overall: "Expand your horizons.", love: "New love approaches.", career: "Opportunities multiply.", luckyNumber: 3, luckyColor: "Violet" }, Yearly: { overall: "Year of expansion.", love: "Love travels far.", career: "Global success.", luckyNumber: 1, luckyColor: "Lavender" } },
  capricorn: { element: "Earth", ruling: "Saturn", Daily: { overall: "Ambition drives you.", love: "Commitment strengthens.", career: "Success through effort.", luckyNumber: 8, luckyColor: "Brown" }, Monthly: { overall: "Steady climb up.", love: "Serious bonds deepen.", career: "Status improves.", luckyNumber: 4, luckyColor: "Black" }, Yearly: { overall: "Year of ascension.", love: "Lasting bonds.", career: "Peak achievements.", luckyNumber: 1, luckyColor: "Gray" } },
  aquarius: { element: "Air", ruling: "Uranus", Daily: { overall: "Innovation sparks.", love: "Unique connections.", career: "Breakthrough ideas.", luckyNumber: 7, luckyColor: "Blue" }, Monthly: { overall: "Rebel with a cause.", love: "Unconventional love.", career: "Revolutionary ideas.", luckyNumber: 11, luckyColor: "Cyan" }, Yearly: { overall: "Year of revolution.", love: "Freedom in love.", career: "Visionary success.", luckyNumber: 2, luckyColor: "Electric Blue" } },
  pisces: { element: "Water", ruling: "Neptune", Daily: { overall: "Dreams guide your way.", love: "Compassion flows.", career: "Creativity blooms.", luckyNumber: 7, luckyColor: "Turquoise" }, Monthly: { overall: "Swim with the current.", love: "Empathy deepens bonds.", career: "Artistic success.", luckyNumber: 12, luckyColor: "Sea Green" }, Yearly: { overall: "Year of dreams.", love: "Soulmate connections.", career: "Artistic mastery.", luckyNumber: 9, luckyColor: "Aquamarine" } }
};

const HoroscopeScreen = () => {
  const [selectedSign, setSelectedSign] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("Daily");
  const scrollY = useRef(new Animated.Value(0)).current;

  const reading = selectedSign ? (HOROSCOPE_DATA as any)[selectedSign.toLowerCase()]?.[selectedPeriod] : null;
  const signInfo = selectedSign ? (HOROSCOPE_DATA as any)[selectedSign.toLowerCase()] : null;

  const onShare = async () => {
    if (!reading) return;
    try {
      const message = `✨ My ${selectedSign} ${selectedPeriod} Horoscope: \n\nOverall: ${reading.overall}\n\nCheck yours on the Cosmic App! 🌌`;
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
            {reading && (
              <View style={styles.resultsCard}>
                <View style={styles.readingHeader}>
                  <View style={styles.headerLeftGroup}>
                    <Sparkles size={isMobile ? 24 : 32} color="#A855F7" />
                    <View style={{ marginLeft: isMobile ? 12 : 20 }}>
                      <Text style={styles.readingTitle}>{selectedSign} {selectedPeriod}</Text>
                      <Text style={styles.readingMeta}>
                        {signInfo?.element} • {signInfo?.ruling}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity onPress={onShare} style={styles.shareButton}>
                    <Text style={styles.shareText}>{isMobile ? "✨" : "Share ✨"}</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Overall Alignment</Text>
                    <Text style={styles.bodyText}>{reading.overall}</Text>
                </View>

                <View style={styles.grid}>
                  <InfoBox icon={<Heart size={20} color="#F472B6"/>} title="Love" text={reading.love} colors={['rgba(244,114,182,0.05)', 'rgba(239,68,68,0.05)']} />
                  <InfoBox icon={<Briefcase size={20} color="#60A5FA"/>} title="Career" text={reading.career} colors={['rgba(96,165,250,0.05)', 'rgba(168,85,247,0.05)']} />
                </View>

                <View style={styles.luckyRow}>
                   <View style={styles.luckyItem}>
                     <Text style={styles.luckyLabel}>Number</Text>
                     <Text style={styles.luckyVal}>{reading.luckyNumber}</Text>
                   </View>
                   <View style={styles.luckyItem}>
                     <Text style={styles.luckyLabel}>Color</Text>
                     <View style={styles.colorRow}>
                        <View style={[styles.colorChip, { backgroundColor: getLuckyColorCode(reading.luckyColor) }]} />
                        <Text style={styles.colorName}>{reading.luckyColor}</Text>
                     </View>
                   </View>
                </View>
                <View style={styles.bottomPadding} />
              </View>
            )}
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