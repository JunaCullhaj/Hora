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
import { X } from 'lucide-react-native';
import { WebView } from 'react-native-webview';
import { useAuth } from '@/src/contexts/AuthContext';
import { astroAPI } from '@/src/services/api';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const planetColors = {
  Sun: '#FFD700', Moon: '#E0E0E0', Mercury: '#FFB347',
  Venus: '#90EE90', Mars: '#FF6347', Jupiter: '#DAA520',
  Saturn: '#A9A9A9', Uranus: '#87CEEB', Neptune: '#4169E1',
  Pluto: '#8B4513', Chiron: '#DDA0DD'
};

const Astrocartography = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [selectedLine, setSelectedLine] = useState<any>(null);
  const [astroData, setAstroData] = useState<any>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  // Listen for messages from the Webview (Mobile)
  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.body) {
        setSelectedLine({
          ...data,
          color: planetColors[data.body as keyof typeof planetColors] || '#FFF'
        });
      }
    } catch (e) {
      console.warn("Failed to parse map message", e);
    }
  };

  // Listen for messages from the iframe (Web)
  useEffect(() => {
    if (Platform.OS === 'web') {
      const webListener = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          if (data.body) {
            setSelectedLine({
              ...data,
              color: planetColors[data.body as keyof typeof planetColors] || '#FFF'
            });
          }
        } catch (e) {}
      };
      window.addEventListener('message', webListener);
      return () => window.removeEventListener('message', webListener);
    }
  }, []);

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

  const generateMapHtml = () => {
    const linesJson = JSON.stringify(astroData?.astrocartography?.lines || []);
    const colorsJson = JSON.stringify(planetColors);
    const userLat = user?.birth?.latitude || 20;
    const userLon = user?.birth?.longitude || 0;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          body { margin: 0; padding: 0; background: #050505; overflow: hidden; }
          #map { height: 100vh; width: 100vw; cursor: crosshair; }
          .leaflet-container { background: #050505 !important; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const map = L.map('map', { zoomControl: false }).setView([${userLat}, ${userLon}], 2);
          
          L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(map);

          const interpretations = {
            Sun: "This is your zone of peak vitality. Here, your 'Sun Sign' energy is amplified, favoring leadership and personal recognition.",
            Moon: "A deeply emotional sector. This line marks where you feel 'at home,' triggering intuition and emotional safety.",
            Mercury: "The channel of intellect. Perfect for communication, travel, and sharp mental clarity.",
            Venus: "Your line of attraction. This region enhances romance, artistic beauty, and financial flow.",
            Mars: "The vector of ambition. Expect high energy, drive, and a competitive edge in this area.",
            Jupiter: "A zone of expansion. This line brings luck, spiritual growth, and broader opportunities.",
            Saturn: "The path of discipline. Here, life demands structure, hard work, and long-term mastery.",
            Uranus: "A sector of breakthrough. Expect sudden insights, rebellion, and unconventional changes.",
            Neptune: "A mystical influence. Ideal for spiritual pursuits and art, though it can cloud practical judgment.",
            Pluto: "The line of rebirth. This area triggers intense transformation and powerful life shifts.",
            Chiron: "The healing path. A place to resolve old wounds and share wisdom with others."
          };

          const lines = ${linesJson};
          const colors = ${colorsJson};

          lines.forEach(line => {
            const color = colors[line.body] || '#FFF';
            const poly = L.polyline(line.coordinates.map(c => [c[0], c[1]]), {
              color: color,
              weight: 3,
              opacity: 0.6,
              lineCap: 'round',
              dashArray: (line.type === 'IC' || line.type === 'DSC') ? '10, 15' : null
            }).addTo(map);

            poly.on('click', () => {
              const payload = JSON.stringify({
                ...line,
                explanation: interpretations[line.body] || "A planetary resonance point."
              });
              
              // Mobile bridge
              if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(payload);
              }
              // Web bridge
              window.parent.postMessage(payload, "*");
            });
          });
        </script>
      </body>
      </html>
    `;
  };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator color="#a855f7" size="large" />
      <Text style={styles.loadingText}>SYNCING GLOBAL VECTORS...</Text>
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
              <View style={styles.badge}><Text style={styles.badgeText}>RESIDENTIAL RESONANCE</Text></View>
              <Text style={styles.title}>ASTRO<Text style={styles.italic}>CARTOGRAPHY</Text></Text>
            </View>

            <View style={styles.mapWrapper}>
              {Platform.OS === 'web' ? (
                <iframe 
                  srcDoc={generateMapHtml()} 
                  style={{ width: '100%', height: '100%', border: 'none', borderRadius: 30 }} 
                />
              ) : (
                <WebView
                  originWhitelist={['*']}
                  source={{ html: generateMapHtml() }}
                  style={styles.map}
                  onMessage={handleMessage}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                />
              )}
            </View>

            {/* Legend */}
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

      {/* INTERPRETATION MODAL */}
      <Modal visible={!!selectedLine} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIndicator} />
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <View style={[styles.largeDot, { backgroundColor: selectedLine?.color }]} />
                <View>
                  <Text style={styles.modalTitle}>{selectedLine?.body} {selectedLine?.type}</Text>
                  <Text style={styles.modalSubtitle}>Celestial Vector Analysis</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setSelectedLine(null)} style={styles.closeIcon}>
                <X color="#fff" size={24} />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalDesc}>{selectedLine?.explanation}</Text>

            <TouchableOpacity style={styles.actionBtn} onPress={() => setSelectedLine(null)}>
              <Text style={styles.actionBtnText}>DISMISS ARCHIVE</Text>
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
  main: { paddingTop: 120, paddingHorizontal: isMobile ? 20 : '10%', paddingBottom: 60 },
  header: { alignItems: 'center', marginBottom: 30 },
  badge: { borderWidth: 1, borderColor: 'rgba(168, 85, 247, 0.4)', backgroundColor: 'rgba(168, 85, 247, 0.1)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginBottom: 15 },
  badgeText: { color: '#A855F7', fontSize: 10, letterSpacing: 2, fontWeight: '900' },
  title: { fontSize: isMobile ? 34 : 64, color: '#fff', fontWeight: '900', textAlign: 'center', letterSpacing: -2 },
  italic: { fontStyle: 'italic', color: '#a855f7', fontWeight: '200' },
  mapWrapper: { height: 500, borderRadius: 30, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', backgroundColor: '#000' },
  map: { flex: 1 },
  legendContainer: { marginTop: 30, paddingVertical: 20 },
  legendHeading: { color: '#fff', fontSize: 11, fontWeight: '900', marginBottom: 15, textAlign: 'center', letterSpacing: 1.5 },
  legendScroll: { gap: 15, paddingHorizontal: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.03)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  planetName: { color: '#94a3b8', fontSize: 10, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { width: '100%', maxWidth: 450, backgroundColor: '#0a0a0a', borderRadius: 30, padding: 30, borderWidth: 1, borderColor: 'rgba(168, 85, 247, 0.4)' },
  modalIndicator: { width: 40, height: 4, backgroundColor: '#333', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  modalTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  largeDot: { width: 18, height: 18, borderRadius: 9 },
  modalTitle: { color: '#fff', fontSize: 28, fontWeight: '900' },
  modalSubtitle: { color: '#a855f7', fontSize: 12, fontWeight: '600' },
  closeIcon: { opacity: 0.7 },
  modalDesc: { color: '#cbd5e1', fontSize: 17, lineHeight: 26, marginBottom: 35, fontWeight: '300' },
  actionBtn: { backgroundColor: '#a855f7', padding: 18, borderRadius: 15, alignItems: 'center' },
  actionBtnText: { color: '#fff', fontWeight: '900', letterSpacing: 1 }
});

export default Astrocartography;