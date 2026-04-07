import React, { useEffect, useState, useRef } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions, 
  Animated, 
  Image, 
  ImageBackground, 
  Platform,
  Pressable 
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/src/contexts/AuthContext';
import { astroAPI } from '@/src/services/api';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const Home = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [sunSign, setSunSign] = useState('Sun Sign');
  const [moonSign, setMoonSign] = useState('Moon Sign');
  const [ascendant, setAscendant] = useState('Ascendant');
  const [loading, setLoading] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  const horoscopeData: { [key: string]: any } = {
    aries: { Daily: { love: 'Passion runs high. A flirty encounter could spark something.' } },
    taurus: { Daily: { love: 'Sensual pleasures call. Enjoy time with loved ones.' } },
    gemini: { Daily: { love: 'Witty banter sparks connections.' } },
    cancer: { Daily: { love: 'Deep emotional connections draw near.' } },
    leo: { Daily: { love: 'Romantic gestures work wonders.' } },
    virgo: { Daily: { love: 'Show love through thoughtful gestures.' } },
    libra: { Daily: { love: 'Charm flows naturally.' } },
    scorpio: { Daily: { love: 'Deep, transformative emotions surface.' } },
    sagittarius: { Daily: { love: 'Optimism attracts love.' } },
    capricorn: { Daily: { love: 'Show love through commitment.' } },
    aquarius: { Daily: { love: 'Connect on intellectual levels.' } },
    pisces: { Daily: { love: 'Romantic dreams become touchable reality.' } }
  };

  useEffect(() => {
    const fetchAstroData = async () => {
      if (!user?.birth?.date) return;
      try {
        setLoading(true);
        const response = await astroAPI.getNatal({
          date: user.birth.date, month: user.birth.month, year: user.birth.year,
          hour: user.birth.hour || 0, minute: user.birth.minute || 0,
          latitude: user.birth.latitude || 0, longitude: user.birth.longitude || 0,
          timezone: user.birth.timezone || 0
        });
        
        if (response.data) {
          const astroData = response.data;
          
          // 1. Gjejmë Diellin dhe Hënën te planetët
          const sun = astroData.planets?.find((p: any) => p.name === 'Sun')?.sign;
          const moon = astroData.planets?.find((p: any) => p.name === 'Moon')?.sign;
          
          // 2. Gjejmë Ashendentin (zakonisht është Shtëpia e Parë ose fushë direkte 'ascendant')
          const asc = astroData.ascendant || astroData.houses?.find((h: any) => h.house === 1 || h.house === "1")?.sign;

          if (sun) setSunSign(sun);
          if (moon) setMoonSign(moon);
          if (asc) setAscendant(asc);
        }
      } catch (err) { 
        console.error("Astro Fetch Error:", err); 
      } finally { 
        setLoading(false); 
      }
    };
    fetchAstroData();
  }, [user]);

  const handleSignNavigation = (type: string, sign: string) => {
    // Nëse nuk është ngarkuar akoma shenja, mos bëj asgjë
    if (sign === 'Sun Sign' || sign === 'Moon Sign' || sign === 'Ascendant' || sign === '...') return;
    
    const routeMap: Record<string, string> = {
      'Sun': 'sun',
      'Moon': 'moon',
      'Ascendant': 'ascendant'
    };

    const folder = routeMap[type];
    const signParam = sign.toLowerCase();
    
    // Navigimi final
    router.push(`/${folder}/${signParam}` as any);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      <PageWrapper>
        <View style={styles.main}>
          <Text style={styles.title}>Welcome To Hora!</Text>
          <Text style={styles.subtitle}>
            {user?.name || user?.displayName || 'Explorer'}
          </Text>

          <View style={styles.signsContainer}>
            {[
              { label: 'Sun', value: sunSign },
              { label: 'Moon', value: moonSign },
              { label: 'Ascendant', value: ascendant },
            ].map((sign) => (
              <Pressable 
                key={sign.label} 
                style={({ pressed }) => [styles.signBox, { opacity: pressed ? 0.7 : 1 }]} 
                onPress={() => handleSignNavigation(sign.label, sign.value)}
              >
                <Text style={styles.signLabel}>{sign.label}</Text>
                <Text style={styles.signValue} numberOfLines={1}>
                  {loading ? '...' : sign.value}
                </Text>
              </Pressable>
            ))}
          </View>

          {sunSign !== 'Sun Sign' && horoscopeData[sunSign.toLowerCase()] && (
            <View style={styles.horoscopeContainer}>
              <View style={styles.horoscopeHeader}>
                <Ionicons name="sparkles" size={20} color="#a855f7" />
                <Text style={styles.horoscopeTitle}>Today's Energy</Text>
              </View>
              <Text style={styles.cardText}>{horoscopeData[sunSign.toLowerCase()].Daily.love}</Text>
            </View>
          )}

          <View style={styles.aboutSection}>
            <Image 
              source={require('@/assets/horoscope.jpg')} 
              style={styles.aboutImage} 
              resizeMode="cover"
            />
            <View style={styles.aboutText}>
              <Text style={styles.aboutTitle}>About Hora</Text>
              <Text style={styles.aboutDesc}>
                At the intersection of ancient celestial wisdom and modern digital precision, we have engineered a bridge across the ages.
              </Text>
            </View>
          </View>

          <TouchableOpacity activeOpacity={0.8} onPress={() => router.push('/natal' as any)}>
            <ImageBackground 
              source={require('@/assets/natal.png')} 
              style={styles.featureHorizontal}
              imageStyle={{ borderRadius: 25 , opacity: 0.3}}
            >
              <Text style={styles.featureHorizontalText}>NATAL CHART ANALYSIS</Text>
            </ImageBackground>
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.8} onPress={() => router.push('/horoscope' as any)}>
            <ImageBackground 
              source={require('@/assets/Horoscopee.jpg')} 
              style={styles.featureHorizontal}
              imageStyle={{ borderRadius: 25 , opacity: 0.3}}
            >
              <Text style={styles.featureHorizontalText}>HOROSCOPE</Text>
            </ImageBackground>
          </TouchableOpacity>

          <View style={styles.trioContainer}>
            {[
              { n: 'heart', l: 'Soulmate Compatibility', r: '/soulmate' }, 
              { n: 'location', l: 'Astrocartography', r: '/astrocartography' }, 
              { n: 'apps', l: 'Tarot Reading', r: '/tarot' }
            ].map((item, i) => (
              <TouchableOpacity key={i} style={styles.trioButton} onPress={() => router.push(item.r as any)}>
                <Ionicons name={item.n as any} size={22} color="#a855f7" />
                <Text style={styles.trioText}>{item.l}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.destinyBtn} onPress={() => router.push('/humandesign' as any)}>
            <View style={styles.destinyTextContainer}>
              <Text style={styles.destinyTitle}>Human Design</Text>
              <Text style={styles.destinyDesc}>A sophisticated deep dive into your blueprint.</Text>
            </View>
            <View style={styles.destinyImageContainer}>
              <Image source={require('@/assets/HD.png')} style={styles.sideImage} resizeMode="cover" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.destinyBtn} onPress={() => router.push('/destinymatrix' as any)}>
            <View style={styles.destinyTextContainer}>
              <Text style={styles.destinyTitle}>Destiny Matrix</Text>
              <Text style={styles.destinyDesc}>Sacred geometry decoding your roadmap.</Text>
            </View>
            <View style={styles.destinyImageContainer}>
              <Image source={require('@/assets/DM.png')} style={styles.sideImage} resizeMode="cover" />
            </View>
          </TouchableOpacity>
        </View>
      </PageWrapper>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  main: { paddingTop: isMobile ? 80 : 120, paddingBottom: 0, width: '100%' },
  title: { fontSize: isMobile ? 32 : 60, fontWeight: '900', textAlign: 'center', color: '#fff', textTransform: 'uppercase', marginTop: isMobile ? 70 : 40 },
  subtitle: { fontSize: isMobile ? 18 : 25, fontWeight: '700', textAlign: 'center', color: '#a855f7', textTransform: 'uppercase', marginBottom: isMobile ? 100 : 50 },
  signsContainer: { flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 15 : 25, marginBottom: isMobile ? 70 : 80, width: '100%' },
  signBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 25, padding: isMobile ? 20 : 30, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  signLabel: { fontSize: 14, color: '#a855f7', fontWeight: '900', textTransform: 'uppercase' },
  signValue: { fontSize: 18, fontWeight: '700', color: '#fff', marginTop: 4 },
  horoscopeContainer: { backgroundColor: 'rgba(168,85,247,0.05)', borderRadius: 15, padding: 20, marginBottom: 40, borderWidth: 1, borderColor: 'rgba(168,85,247,0.2)' },
  horoscopeHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  horoscopeTitle: { fontSize: 13, fontWeight: 'bold', color: '#fff', textTransform: 'uppercase' },
  cardText: { color: 'rgba(255,255,255,0.6)', fontSize: 14, lineHeight: 22 },
  aboutSection: { flexDirection: isMobile ? 'column' : 'row', gap: 25, marginBottom: 60, alignItems: 'center' },
  aboutImage: { width: isMobile ? '100%' : 400, height: 240, borderRadius: 20 },
  aboutText: { flex: 1, alignItems: isMobile ? 'center' : 'flex-start' },
  aboutTitle: { fontSize: 28, fontWeight: 'bold', color: '#a855f7', marginBottom: 10 },
  aboutDesc: { color: 'rgba(255,255,255,0.5)', fontSize: 16, lineHeight: 24, textAlign: isMobile ? 'center' : 'left' },
  featureHorizontal: { height: isMobile ? 160 : 240, borderRadius: 25, marginBottom: 20, justifyContent: 'center', paddingLeft: isMobile ? 20 : 40, overflow: 'hidden' },
  featureHorizontalText: { color: '#fff', fontWeight: '900', fontSize: isMobile ? 18 : 22, textTransform: 'uppercase', backgroundColor: 'rgba(0,0,0,0.5)', padding: 10, borderRadius: 8, alignSelf: 'flex-start' },
  trioContainer: { flexDirection: isMobile ? 'column' : 'row', gap: 15, marginVertical: 20, marginBottom: 40 },
  trioButton: { flex: 1, backgroundColor: 'rgba(48, 34, 61, 0.08)', borderRadius: 20, padding: 25, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  trioText: { color: '#fff', fontSize: 16, fontWeight: '600', marginTop: 8 },
  destinyBtn: { flexDirection: isMobile ? 'column-reverse' : 'row', minHeight: 180, backgroundColor: '#0f0f12', marginBottom: 20, borderRadius: 25, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(168, 85, 247, 0.2)' },
  destinyTextContainer: { flex: 1, padding: 30, justifyContent: 'center' },
  destinyImageContainer: { flex: isMobile ? 0.6 : 0.8, height: isMobile ? 120 : '100%' },
  sideImage: { width: '100%', height: '100%', opacity: 0.3 },
  destinyTitle: { color: '#fff', fontWeight: '700', fontSize: 20, marginBottom: 5 },
  destinyDesc: { color: 'rgba(255,255,255,0.4)', fontSize: 13 },
});

export default Home;