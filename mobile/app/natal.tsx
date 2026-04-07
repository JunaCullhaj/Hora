import React, { useEffect, useState, useRef } from 'react';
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
import { Stack, useRouter } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';
import { astroAPI } from '@/src/services/api';

// Components
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

// Icons
import {
  Sun, Moon, Zap, Heart, Swords, Sparkles,
  Shield, Radio, Droplets, Skull,
  ArrowUpRight, Star, Circle, ChevronRight
} from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

const Natal = () => {
  const { user } = useAuth();
  const router = useRouter();
  const scrollY = useRef(new Animated.Value(0)).current;

  const [planets, setPlanets] = useState<any[]>([]);
  const [houses, setHouses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Helpers ---
  const planetIcons: any = {
    Sun: <Sun size={14} color="#22d3ee" />,
    Moon: <Moon size={14} color="#22d3ee" />,
    Mercury: <Zap size={14} color="#22d3ee" />,
    Venus: <Heart size={14} color="#22d3ee" />,
    Mars: <Swords size={14} color="#22d3ee" />,
    Jupiter: <Sparkles size={14} color="#22d3ee" />,
    Saturn: <Shield size={14} color="#22d3ee" />,
    Uranus: <Radio size={14} color="#22d3ee" />,
    Neptune: <Droplets size={14} color="#22d3ee" />,
    Pluto: <Skull size={14} color="#22d3ee" />,
    Chiron: <Circle size={14} color="#22d3ee" />,
    NorthNode: <ArrowUpRight size={14} color="#22d3ee" />,
    Lilith: <Star size={14} color="#22d3ee" />,
  };

  const navigateToDetail = (body: string, sign: string) => {
    // Map API names to folder names
    const routeMap: any = {
      'Sun': 'sun',
      'Moon': 'moon',
      'Mercury': 'mercury',
      'Venus': 'venus',
      'Mars': 'mars',
      'Jupiter': 'jupiter',
      'Saturn': 'saturn',
      'Uranus': 'uranus',
      'Neptune': 'neptune',
      'Pluto': 'pluto',
      'ASC': 'ascendant', // NDRYSHUAR: Nga 'asc' në 'ascendant' që të përputhet me folderin tënd
      'MC': 'mc'
    };

    const folder = routeMap[body];
    if (folder && sign) {
      // Përdorim toLowerCase() që rruga të jetë psh: /ascendant/scorpio
      const signParam = sign.toLowerCase();
      router.push(`/${folder}/${signParam}` as any);
    }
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
          icon: planetIcons[p.name] || <Sparkles size={14} color="#22d3ee" />
        })));

        const houseDomains = [
          'Identity','Values','Intellect','Roots','Joy','Rituals',
          'Union','Legacy','Expansion','Status','Community','Karma'
        ];

        setHouses((data.houses || Array.from({ length: 12 })).map((h: any, i: number) => {
          const houseNum = i + 1;
          let label = `${houseNum}H`;
          if (houseNum === 1) label = 'ASC';
          if (houseNum === 10) label = 'MC';

          return { id: label, sign: h?.sign || '...', area: houseDomains[i] };
        }));
      } catch (err) {
        console.error("Natal Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNatalChart();
  }, [user]);

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator color="#22d3ee" size="large" />
      <Text style={styles.loadingText}>CALIBRATING GEOMETRY...</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      <Animated.ScrollView
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
      >
        <PageWrapper>
          <View style={styles.main}>
            <View style={styles.header}>
              <View style={styles.badge}><Text style={styles.badgeText}>ARCHITECTURAL ANALYSIS</Text></View>
              <Text style={styles.title}>NATAL <Text style={styles.italic}>CHART</Text></Text>
              <Text style={styles.subtitle}>A technical distribution of planetary energy. Tap a placement to view detailed synthesis.</Text>
            </View>

            <View style={styles.splitRow}>
              {/* Planets Table */}
              <View style={styles.leftColumn}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>PLANETARY PLACEMENTS</Text>
                  <View style={styles.line} />
                </View>

                <View style={styles.tableBox}>
                  {planets.map((p, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={styles.tableRow}
                      onPress={() => navigateToDetail(p.name, p.sign)}
                    >
                      <View style={styles.rowLead}>
                        <View style={styles.miniIcon}>{p.icon}</View>
                        <View>
                          <Text style={styles.mainText}>{p.name.toUpperCase()}</Text>
                          <Text style={styles.signSub}>{p.sign}</Text>
                        </View>
                      </View>
                      <View style={styles.rowEnd}>
                        <Text style={styles.monoText}>{p.deg}</Text>
                        <ChevronRight size={14} color="rgba(255,255,255,0.2)" />
                      </View>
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
                  {houses.map((h, idx) => {
                    const isPressable = h.id === 'ASC' || h.id === 'MC';
                    return (
                      <TouchableOpacity 
                        key={idx} 
                        style={styles.tableRow}
                        disabled={!isPressable}
                        onPress={() => navigateToDetail(h.id, h.sign)}
                      >
                        <View style={styles.rowLead}>
                          <Text style={[styles.monoText, { color: '#22d3ee', width: 35 }]}>{h.id}</Text>
                          <View>
                            <Text style={styles.mainText}>{h.sign.toUpperCase()}</Text>
                            <Text style={styles.signSub}>{h.area.toUpperCase()}</Text>
                          </View>
                        </View>
                        {isPressable && <ChevronRight size={14} color="rgba(255,255,255,0.2)" />}
                      </TouchableOpacity>
                    );
                  })}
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
  subtitle: { color: '#94a3b8', textAlign: 'center', fontSize: isMobile ? 14 : 16, marginTop: 15, maxWidth: 500 },
  splitRow: { flexDirection: isMobile ? 'column' : 'row', gap: 40 },
  leftColumn: { flex: isMobile ? 0 : 1.4 },
  rightColumn: { flex: isMobile ? 0 : 1 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 20 },
  sectionTitle: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  line: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  tableBox: { backgroundColor: 'rgba(255,255,255,0.01)', borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  tableRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.03)' },
  rowLead: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  rowEnd: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  miniIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(34, 211, 238, 0.05)', borderWidth: 1, borderColor: 'rgba(34, 211, 238, 0.15)', alignItems: 'center', justifyContent: 'center' },
  mainText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  signSub: { color: '#64748b', fontSize: 10, fontWeight: '600', marginTop: 1 },
  monoText: { color: '#f59e0b', fontSize: 13, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
});

export default Natal;