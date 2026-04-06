import React, { useEffect, useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Modal, 
  ScrollView, 
  Dimensions, 
  ActivityIndicator,
  Platform,
  Animated
} from 'react-native';
import { Stack } from 'expo-router';
import { X, Globe } from 'lucide-react-native';
import { useAuth } from '@/src/contexts/AuthContext';
import { astroAPI } from '@/src/services/api';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

// --- CONDITIONAL IMPORT ---
let MapView: any;
let Polyline: any;
let PROVIDER_GOOGLE: any;

if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Polyline = Maps.Polyline;
  PROVIDER_GOOGLE = Maps.PROVIDER_GOOGLE;
}

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const planetColors = {
  Sun: '#FFD700', Moon: '#E0E0E0', Mercury: '#FFB347',
  Venus: '#90EE90', Mars: '#FF6347', Jupiter: '#DAA520',
  Saturn: '#A9A9A9', Uranus: '#87CEEB', Neptune: '#4169E1',
  Pluto: '#8B4513', Chiron: '#DDA0DD'
};

const darkMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#0a0a0a" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#4b5563" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#000000" }] },
  { "featureType": "landscape", "elementType": "geometry", "stylers": [{ "color": "#0f172a" }] },
  { "featureType": "administrative", "elementType": "geometry", "stylers": [{ "visibility": "off" }] }
];

const Astrocartography = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [selectedLine, setSelectedLine] = useState<any>(null);
  const [astroData, setAstroData] = useState<any>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchAstroData = async () => {
      if (!user?.birth?.date) { setLoading(false); return; }
      try {
        setLoading(true);
        const response = await astroAPI.getAstrocartography({
          date: user.birth.date, month: user.birth.month, year: user.birth.year,
          hour: user.birth.hour || 0, minute: user.birth.minute || 0,
          latitude: user.birth.latitude || 0, longitude: user.birth.longitude || 0,
          timezone: user.birth.timezone || 0
        });
        if (response.astrocartography?.lines) setAstroData(response);
      } catch (err) {
        console.error('API Error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAstroData();
  }, [user]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#a855f7" size="large" />
        <Text style={styles.loadingText}>CALCULATING PLANETARY VECTORS...</Text>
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
              <View style={styles.badge}>
                <Text style={styles.badgeText}>GLOBAL RESONANCE</Text>
              </View>
              <Text style={styles.title}>ASTRO<Text style={styles.italic}>CARTOGRAPHY</Text></Text>
              <Text style={styles.subtitle}>
                Your planetary influence lines mapped across the globe.
              </Text>
            </View>

            {/* Map Area */}
            <View style={styles.mapWrapper}>
              {Platform.OS === 'web' ? (
                <View style={styles.webFallback}>
                  <Globe color="#a855f7" size={isMobile ? 48 : 64} strokeWidth={1} />
                  <Text style={styles.webFallbackText}>
                    Interactive maps are exclusive to the {"\n"}
                    <Text style={{fontWeight: '900', color: '#fff'}}>Native Mobile Experience.</Text>
                  </Text>
                  <Text style={[styles.webFallbackText, {fontSize: 12, marginTop: 10, color: '#666'}]}>
                    Platform: {Platform.OS} | Current: Web Mode
                  </Text>
                  <Text style={[styles.webFallbackText, {fontSize: 10, marginTop: 5, color: '#999'}]}>
                    Your astrocartography summary is available below.
                  </Text>
                </View>
              ) : (
                <MapView
                  provider={PROVIDER_GOOGLE}
                  style={styles.map}
                  customMapStyle={darkMapStyle}
                  initialRegion={{
                    latitude: 20,
                    longitude: 0,
                    latitudeDelta: 100,
                    longitudeDelta: 100,
                  }}
                >
                  {astroData?.astrocartography?.lines.map((line: any, index: number) => (
                    <Polyline
                      key={index}
                      coordinates={line.coordinates.map((c: any) => ({ latitude: c[0], longitude: c[1] }))}
                      strokeColor={planetColors[line.body as keyof typeof planetColors] || '#FFFFFF'}
                      strokeWidth={isMobile ? 3 : 4}
                      lineDashPattern={(line.type === 'IC' || line.type === 'DSC') ? [10, 10] : undefined}
                      tappable={true}
                      onPress={() => setSelectedLine({
                        ...line,
                        color: planetColors[line.body as keyof typeof planetColors] || '#FFF'
                      })}
                    />
                  ))}
                </MapView>
              )}
            </View>
            {Platform.OS === 'web' && (
              <View style={styles.webSummary}>
                <Text style={styles.summaryHeading}>Astrocartography Line Summary</Text>
                {astroData?.astrocartography?.lines?.slice(0, 8).map((line: any, index: number) => (
                  <View key={index} style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>{line.body} {line.type}</Text>
                    <Text style={styles.summaryText}>
                      {line.description || `Coordinates start at ${line.coordinates?.[0]?.[0]?.toFixed?.(2)}, ${line.coordinates?.[0]?.[1]?.toFixed?.(2)}`}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Legend Section */}
            <View style={styles.legendContainer}>
              <Text style={styles.legendHeading}>PLANETARY CHANNELS</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.legendScroll}>
                {Object.entries(planetColors).map(([planet, color]) => (
                  <View key={planet} style={styles.legendItem}>
                    <View style={[styles.dot, { backgroundColor: color }]} />
                    <Text style={styles.planetName}>{planet.toUpperCase()}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          </View>
        </PageWrapper>
      </Animated.ScrollView>

      {/* MODAL */}
      <Modal visible={!!selectedLine} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIndicator} />
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <View style={[styles.largeDot, { backgroundColor: selectedLine?.color }]} />
                <View>
                    <Text style={styles.modalTitle}>{selectedLine?.body} {selectedLine?.type}</Text>
                    <Text style={styles.modalSubtitle}>Peak Resonance Vector</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setSelectedLine(null)} style={styles.closeIcon}>
                <X color="#fff" size={20} />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalDesc}>
              This line represents the {selectedLine?.body} energy at its maximum intensity. Relocating to areas along this path can amplify these celestial themes.
            </Text>

            <TouchableOpacity style={styles.actionBtn} onPress={() => setSelectedLine(null)}>
              <Text style={styles.actionBtnText}>SYNC COORDINATES</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  loadingContainer: { flex: 1, backgroundColor: '#050505', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#a855f7', marginTop: 20, letterSpacing: 2, fontWeight: '900', fontSize: 10 },
  main: { 
    paddingTop: isMobile ? 200 : 120, 
    paddingHorizontal: isMobile ? 20 : '10%', 
    paddingBottom: 60 
  },
  header: { alignItems: 'center', marginBottom: isMobile ? 30 : 50 },
  badge: { 
    borderWidth: 1, 
    borderColor: 'rgba(168, 85, 247, 0.4)', 
    backgroundColor: 'rgba(168, 85, 247, 0.1)', 
    paddingHorizontal: 12, 
    paddingVertical: 4, 
    borderRadius: 20, 
    marginBottom: 15 
  },
  badgeText: { color: '#A855F7', fontSize: 15, letterSpacing: 2, fontWeight: '900' },
  title: { fontSize: isMobile ? 34 : 56, color: '#fff', fontWeight: '900', letterSpacing: -1, textAlign: 'center' },
  italic: { fontStyle: 'italic', color: '#a855f7', fontWeight: '300' },
  subtitle: { color: '#94a3b8', textAlign: 'center', fontSize: isMobile ? 14 : 18, lineHeight: 24, marginTop: 10, maxWidth: 600, marginBottom: isMobile ? 40 : 20 },

  mapWrapper: { 
    height: isMobile ? 400 : 550, 
    borderRadius: isMobile ? 25 : 45, 
    overflow: 'hidden', 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)',
    backgroundColor: '#000',
  },
  map: { width: '100%', height: '100%' },
  webFallback: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  webFallbackText: { color: '#94a3b8', textAlign: 'center', fontSize: isMobile ? 16 : 20, marginTop: 15, lineHeight: 26 },
  webSummary: { marginTop: 25, gap: 14 },
  summaryHeading: { color: '#fff', fontSize: 14, fontWeight: '900', letterSpacing: 1.5, marginBottom: 10, textTransform: 'uppercase' },
  summaryItem: { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(168,85,247,0.2)', borderWidth: 1, borderRadius: 18, padding: 16, marginBottom: 12 },
  summaryLabel: { color: '#fff', fontSize: 13, fontWeight: '700', marginBottom: 6 },
  summaryText: { color: '#cbd5e1', fontSize: 12, lineHeight: 18 },

  legendContainer: { marginTop: 30, paddingVertical: 25, borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  legendHeading: { color: '#fff', fontSize: 11, fontWeight: '900', marginBottom: 15, letterSpacing: 2, textAlign: 'center' },
  legendScroll: { gap: 15, paddingHorizontal: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.03)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  planetName: { color: '#94a3b8', fontSize: 10, fontWeight: '700' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  modalContent: { 
    backgroundColor: '#0a0a0a', 
    borderTopLeftRadius: 35, 
    borderTopRightRadius: 35, 
    padding: isMobile ? 25 : 45, 
    borderWidth: 1, 
    borderColor: 'rgba(168, 85, 247, 0.2)' 
  },
  modalIndicator: { width: 36, height: 4, backgroundColor: '#333', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  modalTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  largeDot: { width: 16, height: 16, borderRadius: 8 },
  modalTitle: { color: '#fff', fontSize: isMobile ? 24 : 32, fontWeight: '900' },
  modalSubtitle: { color: '#a855f7', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  closeIcon: { backgroundColor: '#1a1a1a', padding: 8, borderRadius: 15 },
  modalDesc: { color: '#94a3b8', lineHeight: 24, fontSize: isMobile ? 15 : 18, marginBottom: 30 },
  actionBtn: { 
    backgroundColor: '#a855f7', 
    padding: 18, 
    borderRadius: 20, 
    alignItems: 'center',
  },
  actionBtnText: { color: '#fff', fontWeight: '900', fontSize: 16, letterSpacing: 1 }
});

export default Astrocartography;