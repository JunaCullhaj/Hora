import React, { useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Animated,
  Platform,
  StatusBar,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { ZODIAC_IMAGES } from '../constants/Assets';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';

const ZODIAC_DATA = [
  { name: "Aries", date: "Mar 21 - Apr 19", element: "Fire" },
  { name: "Taurus", date: "Apr 20 - May 20", element: "Earth" },
  { name: "Gemini", date: "May 21 - Jun 20", element: "Air" },
  { name: "Cancer", date: "Jun 21 - Jul 22", element: "Water" },
  { name: "Leo", date: "Jul 23 - Aug 22", element: "Fire" },
  { name: "Virgo", date: "Aug 23 - Sep 22", element: "Earth" },
  { name: "Libra", date: "Sep 23 - Oct 22", element: "Air" },
  { name: "Scorpio", date: "Oct 23 - Nov 21", element: "Water" },
  { name: "Sagittarius", date: "Nov 22 - Dec 21", element: "Fire" },
  { name: "Capricorn", date: "Dec 22 - Jan 19", element: "Earth" },
  { name: "Aquarius", date: "Jan 20 - Feb 18", element: "Air" },
  { name: "Pisces", date: "Feb 19 - Mar 20", element: "Water" }
];

const Zodiac = () => {
  const router = useRouter();
  const scrollY = useRef(new Animated.Value(0)).current;

  const renderSign = ({ item }: { item: typeof ZODIAC_DATA[0] }) => {
    const signKey = item.name.toLowerCase();
    const imageSource = ZODIAC_IMAGES[signKey] || ZODIAC_IMAGES.aries;

    return (
      <TouchableOpacity 
        style={styles.card}
        activeOpacity={0.7}
        onPress={() => router.push(`/sun/${signKey}` as any)}
      >
        <View style={styles.imageInnerWrapper}>
          <Image 
            source={imageSource} 
            style={styles.signImage}
            resizeMode="contain" 
          />
          <View style={styles.elementTag}>
            <Text style={styles.elementText}>{item.element.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.signName}>{item.name}</Text>
          <Text style={styles.signDate}>{item.date.toUpperCase()}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      <PageWrapper>
        <View style={styles.mainContent}>

          {/* Header section inside the wrapper */}
          <View style={styles.header}>
            <Text style={styles.mainTitle}>The Twelve Signs</Text>
            <Text style={styles.subtitle}>
              Explore the characteristics and celestial timing of the zodiac.
            </Text>
          </View>

          <View style={styles.grid}>
            {ZODIAC_DATA.map((item) => (
              <View key={item.name} style={styles.cardWrapper}>
                {renderSign({ item })}
              </View>
            ))}
          </View>
        </View>
      </PageWrapper>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  mainContent: {
    paddingTop: isWeb ? 100 : 80,
    width: '100%',
  },
  header: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: isWeb ? 48 : 32,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.4)',
    textAlign: 'center',
    marginTop: 12,
    maxWidth: 600,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    width: '100%',
    paddingBottom: 100,
  },
  cardWrapper: {
    width: isWeb ? '25%' : '50%', 
    padding: 8,
  },
  card: {
    backgroundColor: '#050505',
    borderRadius: 25,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    width: '100%',
    alignItems: 'center',
  },
  imageInnerWrapper: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#0a0a0c',
    borderRadius: 20,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signImage: {
    width: '120%',
    height: '120%',
  },
  elementTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  elementText: {
    color: '#a855f7',
    fontSize: 9,
    fontWeight: '800',
  },
  infoContainer: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  signName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  signDate: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    marginTop: 2,
  },
});

export default Zodiac;