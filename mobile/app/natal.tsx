import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { Stack } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';
import { astroAPI } from '@/src/services/api';

// Components
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

// Icons
import {
  Sun, Moon, Zap, Heart, Swords, Sparkles,
  Shield, Radio, Droplets, Skull,
  ArrowUpRight, Star, Circle
} from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

const Natal = () => {
  const { user } = useAuth();
  const scrollY = useRef(new Animated.Value(0)).current;

  const [planets, setPlanets] = useState<any[]>([]);
  const [houses, setHouses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlacement, setSelectedPlacement] = useState<any>(null);

  // --- Configuration Helpers ---
  const planetIcons: any = {
    Sun: <Sun size={16} color="#22d3ee" />,
    Moon: <Moon size={16} color="#22d3ee" />,
    Mercury: <Zap size={16} color="#22d3ee" />,
    Venus: <Heart size={16} color="#22d3ee" />,
    Mars: <Swords size={16} color="#22d3ee" />,
    Jupiter: <Sparkles size={16} color="#22d3ee" />,
    Saturn: <Shield size={16} color="#22d3ee" />,
    Uranus: <Radio size={16} color="#22d3ee" />,
    Neptune: <Droplets size={16} color="#22d3ee" />,
    Pluto: <Skull size={16} color="#22d3ee" />,
    Chiron: <Circle size={16} color="#22d3ee" />,
    NorthNode: <ArrowUpRight size={16} color="#22d3ee" />,
    Lilith: <Star size={16} color="#22d3ee" />,
  };

  const getElementColor = (el: string) => {
    const colors: any = { Fire: '#ef4444', Earth: '#10b981', Air: '#f59e0b', Water: '#3b82f6' };
    return colors[el] || '#94a3b8';
  };

  const getPlacementExplanation = (name: string, sign: string) => {
    const descriptions: any = {
      Sun: 'your core identity', Moon: 'your emotional nature', Mercury: 'your mind and reason',
      Venus: 'your values and harmony', Mars: 'your drive and willpower', Jupiter: 'your growth and luck',
      Saturn: 'your discipline', Uranus: 'your innovation', Neptune: 'your intuition',
      Pluto: 'your transformation', Chiron: 'your healing', NorthNode: 'your soul direction', Lilith: 'your hidden desires'
    };
    const signPhrases: any = {
      Aries: 'with bold leadership', Taurus: 'with grounded stability', Gemini: 'with curious communication',
      Cancer: 'with intuitive sensitivity', Leo: 'with radiant confidence', Virgo: 'with practical precision',
      Libra: 'with graceful balance', Scorpio: 'with deep power', Sagittarius: 'with adventurous optimism',
      Capricorn: 'with disciplined ambition', Aquarius: 'with innovative insight', Pisces: 'with compassionate flow'
    };
    return `${name} in ${sign} shows ${descriptions[name] || 'a key area'} expressed ${signPhrases[sign] || 'distinctly'}.`;
  };

  // --- Data Fetching ---
  useEffect(() => {
    const fetchNatalChart = async () => {
      if (!user?.birth?.date) { setLoading(false); return; }
      try {
        setLoading(true);
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const response = await astroAPI.getNatal({
          date: user.birth.date, month: user.birth.month, year: user.birth.year,
          hour: user.birth.hour || 0, minute: user.birth.minute || 0,
          latitude: user.birth.latitude || 0, longitude: user.birth.longitude || 0,
          timezone,
        });

        const data = response.data;
        if (!data) return;

        const elementMap: any = {
          Aries: 'Fire', Leo: 'Fire', Sagittarius: 'Fire',
          Taurus: 'Earth', Virgo: 'Earth', Capricorn: 'Earth',
          Gemini: 'Air', Libra: 'Air', Aquarius: 'Air',
          Cancer: 'Water', Scorpio: 'Water', Pisces: 'Water'
        };

        setPlanets((data.planets || []).map((p: any) => ({
          ...p,
          deg: `${Math.floor((p.full_degree ?? p.degree ?? 0) % 30)}°`,
          el: elementMap[p.sign] || 'Unknown',
          icon: planetIcons[p.name] || <Sparkles size={16} color="#22d3ee" />
        })));

        const houseDomains = [
          'Identity','Values','Intellect','Roots','Joy','Rituals',
          'Union','Legacy','Expansion','Status','Community','Karma'
        ];

        setHouses((data.houses || Array.from({ length: 12 })).map((h: any, i: number) => {
          const houseNum = i + 1;
          let label = `${houseNum}H`;
          if (houseNum === 1) label = 'ASC'; // House 1 -> ASC
          if (houseNum === 10) label = 'MC';  // House 10 -> MC

          return {
            id: label,
            sign: h?.sign || '...',
            area: houseDomains[i],
          };
        }));
      } catch (err) {
        console.error("Natal Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNatalChart();
  }, [user]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#22d3ee" size="large" />
        <Text style={styles.loadingText}>CALIBRATING GEOMETRY...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
      >
        <PageWrapper>
          <View style={styles.main}>
            
            {/* Header Section */}
            <View style={styles.header}>
              <View style={styles.badge}><Text style={styles.badgeText}>ARCHITECTURAL ANALYSIS</Text></View>
              <Text style={styles.title}>NATAL <Text style={styles.italic}>DATA</Text></Text>
              <Text style={styles.subtitle}>A technical distribution of planetary energy across your unique local horizon.</Text>
            </View>

            {/* Insight Card */}
            <View style={styles.explanationCard}>
              <Text style={styles.explanationTitle}>
                {selectedPlacement ? `${selectedPlacement.name} in ${selectedPlacement.sign}` : 'Tap any placement'}
              </Text>
              <Text style={styles.explanationText}>
                {selectedPlacement ? selectedPlacement.description : 'Select a planet to reveal a technical explanation of how that energy is expressed in your life.'}
              </Text>
            </View>

            <View style={styles.splitRow}>
              {/* Planets Table */}
              <View style={styles.leftColumn}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>PLANETARY PLACEMENTS</Text>
                  <View style={styles.line} />
                </View>

                <View style={styles.tableBox}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.colLabel, { flex: isMobile ? 1.5 : 2 }]}>BODY</Text>
                    <Text style={[styles.colLabel, { flex: 1.5 }]}>SIGN</Text>
                    <Text style={[styles.colLabel, { flex: 1, textAlign: 'right' }]}>DEG</Text>
                    {!isMobile && <Text style={[styles.colLabel, { flex: 1, textAlign: 'right' }]}>ELEMENT</Text>}
                  </View>

                  {planets.map((p, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={styles.tableRow}
                      onPress={() => setSelectedPlacement({
                        name: p.name,
                        sign: p.sign,
                        description: getPlacementExplanation(p.name, p.sign),
                      })}
                    >
                      <View style={[styles.cell, { flex: isMobile ? 1.5 : 2, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
                        <View style={styles.miniIcon}>{p.icon}</View>
                        <Text style={styles.mainText}>{p.name.toUpperCase()}</Text>
                      </View>
                      <Text style={[styles.subText, { flex: 1.5 }]}>{p.sign}</Text>
                      <Text style={[styles.monoText, { flex: 1, textAlign: 'right' }]}>{p.deg}</Text>
                      {!isMobile && (
                        <View style={{ flex: 1, alignItems: 'flex-end' }}>
                          <Text style={[styles.elText, { color: getElementColor(p.el) }]}>{p.el.toUpperCase()}</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Houses Table */}
              <View style={styles.rightColumn}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>THE 12 HOUSES</Text>
                  <View style={styles.line} />
                </View>

                <View style={styles.tableBox}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.colLabel, { flex: 0.8 }]}>ID</Text>
                    <Text style={[styles.colLabel, { flex: 1.5 }]}>SIGN</Text>
                    <Text style={[styles.colLabel, { flex: 2, textAlign: 'right' }]}>DOMAIN</Text>
                  </View>

                  {houses.map((h, idx) => (
                    <View key={idx} style={styles.tableRow}>
                      <Text style={[styles.monoText, { flex: 0.8, color: '#22d3ee' }]}>{h.id}</Text>
                      <Text style={[styles.mainText, { flex: 1.5 }]}>{h.sign.toUpperCase()}</Text>
                      <Text style={[styles.subText, { flex: 2, textAlign: 'right', fontSize: 10 }]}>{h.area.toUpperCase()}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>

          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  loadingContainer: { flex: 1, backgroundColor: '#050505', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#22d3ee', marginTop: 20, letterSpacing: 3, fontWeight: '900', fontSize: 10 },
  main: { paddingTop: isMobile ? 100 : 120, paddingHorizontal: isMobile ? 20 : '5%', paddingBottom: 100 },
  header: { alignItems: 'center', marginBottom: isMobile ? 40 : 60 },
  badge: { borderWidth: 1, borderColor: 'rgba(34, 211, 238, 0.4)', backgroundColor: 'rgba(34, 211, 238, 0.1)', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 30, marginBottom: 20 },
  badgeText: { color: '#22d3ee', fontSize: 10, letterSpacing: 3, fontWeight: '900' },
  title: { fontSize: isMobile ? 42 : 80, color: '#fff', fontWeight: '900', letterSpacing: isMobile ? -1 : -4, textAlign: 'center' },
  italic: { fontStyle: 'italic', color: '#22d3ee', fontWeight: '200' },
  subtitle: { color: '#94a3b8', textAlign: 'center', fontSize: isMobile ? 14 : 18, lineHeight: 24, marginTop: 15, maxWidth: 600 },
  explanationCard: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', padding: 24, marginBottom: 40 },
  explanationTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginBottom: 8 },
  explanationText: { color: '#94a3b8', fontSize: 15, lineHeight: 22 },
  splitRow: { flexDirection: isMobile ? 'column' : 'row', gap: 40 },
  leftColumn: { flex: isMobile ? 0 : 2 },
  rightColumn: { flex: isMobile ? 0 : 1 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 20 },
  sectionTitle: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  line: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  tableBox: { backgroundColor: 'rgba(255,255,255,0.01)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  tableHeader: { flexDirection: 'row', padding: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.02)' },
  colLabel: { color: '#64748b', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.03)' },
  cell: { justifyContent: 'center' },
  miniIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(34, 211, 238, 0.05)', borderWidth: 1, borderColor: 'rgba(34, 211, 238, 0.15)', alignItems: 'center', justifyContent: 'center' },
  mainText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  subText: { color: '#94a3b8', fontSize: 12 },
  monoText: { color: '#f59e0b', fontSize: 13, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  elText: { fontSize: 9, fontWeight: '900' },
});

export default Natal;