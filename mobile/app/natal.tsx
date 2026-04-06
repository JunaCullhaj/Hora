import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  Platform
} from 'react-native';
import { Stack } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';
import { astroAPI } from '@/src/services/api';

// Components
import NatalChartWheel from '../components/NatalChartWheel';
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

// Icons
import {
  Sun, Moon, Zap, Heart, Swords, Sparkles,
  Shield, Radio, Droplets, Skull,
  ArrowUpRight, Crown, Star, Circle
} from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

const Natal = () => {
  const { user } = useAuth();
  const scrollY = useRef(new Animated.Value(0)).current;

  const [planets, setPlanets] = useState<any[]>([]);
  const [houses, setHouses] = useState<any[]>([]);
  const [points, setPoints] = useState<any[]>([]);
  const [ascendantData, setAscendantData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const planetIcons = {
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
    switch (el) {
      case 'Fire': return '#ef4444';
      case 'Earth': return '#10b981';
      case 'Air': return '#f59e0b';
      case 'Water': return '#3b82f6';
      default: return '#94a3b8';
    }
  };

  const [selectedPlacement, setSelectedPlacement] = useState<any>(null);

  const signPhrase = (sign: string) => {
    const phrases: any = {
      Aries: 'with bold leadership and courage',
      Taurus: 'with grounded stability and endurance',
      Gemini: 'with curious communication and flexibility',
      Cancer: 'with intuitive sensitivity and care',
      Leo: 'with radiant creativity and confidence',
      Virgo: 'with practical precision and discernment',
      Libra: 'with graceful balance and charm',
      Scorpio: 'with deep power and transformation',
      Sagittarius: 'with adventurous optimism and vision',
      Capricorn: 'with disciplined ambition and structure',
      Aquarius: 'with innovative independence and insight',
      Pisces: 'with compassionate imagination and flow',
      MC: 'focused on public purpose and reputation',
    };
    return phrases[sign] || 'with a distinct energetic influence';
  };

  const placementPhrase = (name: string) => {
    const descriptions: any = {
      Sun: 'your core identity and vital life force',
      Moon: 'your emotional nature and inner world',
      Mercury: 'your mind, communication, and reason',
      Venus: 'your values, harmony, and relationships',
      Mars: 'your drive, courage, and willpower',
      Jupiter: 'your growth, luck, and beliefs',
      Saturn: 'your discipline, focus, and lessons',
      Uranus: 'your innovation, change, and rebellion',
      Neptune: 'your imagination, dreams, and intuition',
      Pluto: 'your transformation, power, and regeneration',
      Chiron: 'your healing journey and inner wounds',
      NorthNode: 'your soul direction and future pattern',
      Lilith: 'your untamed edge and hidden desire',
      Ascendant: 'your outward persona and first impression',
      Midheaven: 'your public mission and reputation',
    };
    return descriptions[name] || 'a key area of your chart';
  };

  const getPlacementExplanation = (name: string, sign: string) => {
    return `${name} in ${sign} shows ${placementPhrase(name)} ${signPhrase(sign)}.`;
  };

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
        if (!data) throw new Error('No data');

        if (data.ascendant) setAscendantData({ sign: data.ascendant, longitude: 0 });

        const elementMap: any = {
          Aries: 'Fire', Taurus: 'Earth', Gemini: 'Air', Cancer: 'Water',
          Leo: 'Fire', Virgo: 'Earth', Libra: 'Air', Scorpio: 'Water',
          Sagittarius: 'Fire', Capricorn: 'Earth', Aquarius: 'Air', Pisces: 'Water'
        };

        setPlanets((data.planets || []).map((p: any) => ({
          name: p.name,
          sign: p.sign,
          deg: `${Math.floor((p.full_degree ?? p.degree ?? 0) % 30)}°`,
          el: elementMap[p.sign] || 'Unknown',
          icon: planetIcons[p.name as keyof typeof planetIcons] || <Sparkles size={16} color="#22d3ee" />
        })));

        const houseDomains = [
          'Identity','Values','Intellect','Roots','Joy','Rituals',
          'Union','Legacy','Expansion','Status','Community','Karma'
        ];

        setHouses((data.houses || Array.from({ length: 12 })).map((h: any, i: number) => ({
          id: `${i + 1}H`,
          sign: h?.sign || '...',
          area: houseDomains[i],
        })));

        setPoints([
          { name: 'Ascendant', sign: data.ascendant?.sign || '...', deg: `${Math.floor((data.ascendant?.longitude || 0) % 30)}°`, icon: <ArrowUpRight size={18} color="#f59e0b" />, arch: 'Soul Compass' },
          { name: 'Midheaven', sign: 'MC', deg: '—', icon: <Crown size={18} color="#f59e0b" />, arch: 'Public Zenith' }
        ]);
      } catch (err) { console.error(err); } finally { setLoading(false); }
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
            
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.badge}><Text style={styles.badgeText}>ARCHITECTURAL ANALYSIS</Text></View>
              <Text style={styles.title}>NATAL <Text style={styles.italic}>DATA</Text></Text>
              <Text style={styles.subtitle}>A technical distribution of planetary energy across your unique local horizon.</Text>
            </View>

            {/* Chart Wheel */}
            <View style={styles.chartWrapper}>
              <NatalChartWheel planets={planets} houses={houses} ascendant={ascendantData} />
            </View>

            {selectedPlacement ? (
              <View style={styles.explanationCard}>
                <Text style={styles.explanationTitle}>{`${selectedPlacement.name} in ${selectedPlacement.sign}`}</Text>
                <Text style={styles.explanationText}>{selectedPlacement.description}</Text>
              </View>
            ) : (
              <View style={styles.explanationCard}>
                <Text style={styles.explanationTitle}>Tap any planet or point</Text>
                <Text style={styles.explanationText}>Select a chart placement to reveal a short explanation of how that energy is expressed.</Text>
              </View>
            )}

            {/* Side-by-Side Tables (2/3 and 1/3 split) - Stacks on Mobile */}
            <View style={styles.splitRow}>
              
              {/* LEFT: Planetary Placements */}
              <View style={styles.leftColumn}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>PLANETARY PLACEMENTS</Text>
                  <View style={styles.line} />
                </View>

                <View style={styles.tableContainer}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.columnLabel, { flex: isMobile ? 1.5 : 2 }]}>BODY</Text>
                    <Text style={[styles.columnLabel, { flex: 1.5 }]}>SIGN</Text>
                    <Text style={[styles.columnLabel, { flex: 1, textAlign: 'right' }]}>DEG</Text>
                    {!isMobile && <Text style={[styles.columnLabel, { flex: 1, textAlign: 'right' }]}>ELEMENT</Text>}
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
                      <View style={[styles.cell, { flex: isMobile ? 1.5 : 2, flexDirection: 'row', alignItems: 'center', gap: isMobile ? 6 : 10 }]}>
                        <View style={styles.miniIconCircle}>{p.icon}</View>
                        <Text style={[styles.mainCellText, isMobile && { fontSize: 11 }]}>{p.name.toUpperCase()}</Text>
                      </View>
                      <Text style={[styles.subCellText, { flex: 1.5 }, isMobile && { fontSize: 11 }]}>{p.sign}</Text>
                      <Text style={[styles.monoText, { flex: 1, textAlign: 'right' }, isMobile && { fontSize: 11 }]}>{p.deg}</Text>
                      {!isMobile && (
                        <View style={[styles.cell, { flex: 1, alignItems: 'flex-end' }]}>
                          <Text style={[styles.elementText, { color: getElementColor(p.el) }]}>{p.el.toUpperCase()}</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* RIGHT: The 12 Houses */}
              <View style={styles.rightColumn}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>THE 12 HOUSES</Text>
                  <View style={styles.line} />
                </View>

                <View style={styles.tableContainer}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.columnLabel, { flex: 0.8 }]}>ID</Text>
                    <Text style={[styles.columnLabel, { flex: 2 }]}>SIGN</Text>
                    <Text style={[styles.columnLabel, { flex: 2, textAlign: 'right' }]}>DOMAIN</Text>
                  </View>

                  {houses.map((h, idx) => (
                    <View key={idx} style={[styles.tableRow, { paddingVertical: isMobile ? 15 : 18.5 }]}>
                      <Text style={[styles.monoText, { flex: 0.8, color: '#22d3ee', fontSize: isMobile ? 11 : 13 }]}>{h.id}</Text>
                      <Text style={[styles.mainCellText, { flex: 2, fontSize: isMobile ? 11 : 13 }]}>{h.sign.toUpperCase()}</Text>
                      <Text style={[styles.subCellText, { flex: 2, textAlign: 'right', fontSize: isMobile ? 9 : 11 }]}>{h.area}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>

            {/* BOTTOM: Celestial Thresholds */}
            <View style={[styles.sectionHeader, { marginTop: isMobile ? 50 : 80 }]}>
              <Text style={styles.sectionTitle}>CELESTIAL THRESHOLDS</Text>
              <View style={styles.line} />
            </View>

            <View style={styles.tableContainer}>
              <View style={styles.tableHeader}>
                <Text style={[styles.columnLabel, { flex: 2 }]}>POINT</Text>
                <Text style={[styles.columnLabel, { flex: 1.5 }]}>SIGN</Text>
                <Text style={[styles.columnLabel, { flex: 1, textAlign: 'right' }]}>POS</Text>
                {!isMobile && <Text style={[styles.columnLabel, { flex: 1.5, textAlign: 'right' }]}>ARCHETYPE</Text>}
              </View>

              {points.map((p, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.tableRow}
                  onPress={() => setSelectedPlacement({
                    name: p.name,
                    sign: p.sign,
                    description: getPlacementExplanation(p.name, p.sign),
                  })}
                >
                  <View style={[styles.cell, { flex: 2, flexDirection: 'row', alignItems: 'center', gap: isMobile ? 8 : 12 }]}>
                    <View style={[styles.miniIconCircle, { borderColor: 'rgba(245, 158, 11, 0.3)' }]}>{p.icon}</View>
                    <Text style={[styles.mainCellText, isMobile && { fontSize: 11 }]}>{p.name.toUpperCase()}</Text>
                  </View>
                  <Text style={[styles.subCellText, { flex: 1.5 }, isMobile && { fontSize: 11 }]}>{p.sign}</Text>
                  <Text style={[styles.monoText, { flex: 1, textAlign: 'right' }, isMobile && { fontSize: 11 }]}>{p.deg}</Text>
                  {!isMobile && (
                    <Text style={[styles.subCellText, { flex: 1.5, textAlign: 'right', fontSize: 10, color: '#f59e0b', letterSpacing: 1 }]}>
                      {p.arch.toUpperCase()}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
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
  
  main: { 
    paddingTop: isMobile ? 100 : 120, 
    paddingHorizontal: isMobile ? 20 : '5%', 
    paddingBottom: 100 
  },
  
  header: { alignItems: 'center', marginBottom: isMobile ? 40 : 60 },
  badge: { borderWidth: 1, borderColor: 'rgba(34, 211, 238, 0.4)', backgroundColor: 'rgba(34, 211, 238, 0.1)', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 30, marginBottom: 20 },
  badgeText: { color: '#22d3ee', fontSize: 10, letterSpacing: 3, fontWeight: '900' },
  title: { fontSize: isMobile ? 42 : 80, color: '#fff', fontWeight: '900', letterSpacing: isMobile ? -1 : -4, textAlign: 'center' },
  italic: { fontStyle: 'italic', color: '#22d3ee', fontWeight: '200' },
  subtitle: { color: '#94a3b8', textAlign: 'center', fontSize: isMobile ? 15 : 18, lineHeight: isMobile ? 24 : 28, marginTop: 15, maxWidth: isMobile ? '100%' : '85%' },

  chartWrapper: { 
    alignItems: 'center', 
    alignSelf: 'center', 
    marginVertical: isMobile ? 30 : 60, 
    padding: isMobile ? 15 : 40, 
    backgroundColor: 'rgba(255,255,255,0.01)', 
    borderRadius: SCREEN_WIDTH, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.03)',
    width: isMobile ? SCREEN_WIDTH * 0.9 : 'auto'
  },

  explanationCard: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: isMobile ? 18 : 24,
    marginBottom: isMobile ? 30 : 40,
  },
  explanationTitle: {
    color: '#fff',
    fontSize: isMobile ? 16 : 20,
    fontWeight: '900',
    marginBottom: 10,
  },
  explanationText: {
    color: '#94a3b8',
    fontSize: isMobile ? 13 : 16,
    lineHeight: isMobile ? 20 : 24,
  },

  splitRow: { 
    flexDirection: isMobile ? 'column' : 'row', 
    gap: isMobile ? 40 : 40, 
    width: '100%' 
  },
  leftColumn: { flex: isMobile ? 0 : 2 },
  rightColumn: { flex: isMobile ? 0 : 1 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 20 },
  sectionTitle: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 3 },
  line: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },

  tableContainer: { backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 25, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  tableHeader: { flexDirection: 'row', paddingHorizontal: 15, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.02)' },
  columnLabel: { color: '#64748b', fontSize: 8, fontWeight: '900', letterSpacing: 2 },
  
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: isMobile ? 16 : 20, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.03)' },
  cell: { justifyContent: 'center' },
  miniIconCircle: { 
    width: isMobile ? 28 : 32, 
    height: isMobile ? 28 : 32, 
    borderRadius: 16, 
    backgroundColor: 'rgba(34, 211, 238, 0.05)', 
    borderWidth: 1, 
    borderColor: 'rgba(34, 211, 238, 0.2)', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  mainCellText: { color: '#fff', fontSize: 13, fontWeight: '800', letterSpacing: 0.5 },
  subCellText: { color: '#94a3b8', fontSize: 12, fontWeight: '500' },
  monoText: { color: '#f59e0b', fontSize: 13, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  elementText: { fontSize: 9, fontWeight: '900', letterSpacing: 1 },
});

export default Natal;