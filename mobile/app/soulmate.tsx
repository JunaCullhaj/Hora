import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Animated,
  Dimensions,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { Stack } from 'expo-router';
import { Heart, Sparkles } from 'lucide-react-native';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

const COMPATIBILITY_MATRIX: Record<string, Record<string, number>> = {
  aries:       { aries: 75, taurus: 50, gemini: 85, cancer: 55, leo: 95, virgo: 45, libra: 75, scorpio: 60, sagittarius: 90, capricorn: 45, aquarius: 85, pisces: 40 },
  taurus:      { aries: 50, taurus: 85, gemini: 55, cancer: 90, leo: 50, virgo: 95, libra: 65, scorpio: 85, sagittarius: 45, capricorn: 90, aquarius: 55, pisces: 80 },
  gemini:      { aries: 85, taurus: 55, gemini: 80, cancer: 60, leo: 80, virgo: 85, libra: 95, scorpio: 55, sagittarius: 85, capricorn: 60, aquarius: 95, pisces: 65 },
  cancer:      { aries: 55, taurus: 90, gemini: 60, cancer: 85, leo: 60, virgo: 95, libra: 55, scorpio: 95, sagittarius: 50, capricorn: 80, aquarius: 50, pisces: 95 },
  leo:         { aries: 95, taurus: 50, gemini: 80, cancer: 60, leo: 85, virgo: 60, libra: 80, scorpio: 65, sagittarius: 95, capricorn: 50, aquarius: 75, pisces: 55 },
  virgo:       { aries: 45, taurus: 95, gemini: 85, cancer: 95, leo: 60, virgo: 80, libra: 65, scorpio: 75, sagittarius: 50, capricorn: 95, aquarius: 65, pisces: 85 },
  libra:       { aries: 75, taurus: 65, gemini: 95, cancer: 55, leo: 80, virgo: 65, libra: 80, scorpio: 65, sagittarius: 80, capricorn: 60, aquarius: 90, pisces: 70 },
  scorpio:     { aries: 60, taurus: 85, gemini: 55, cancer: 95, leo: 65, virgo: 75, libra: 65, scorpio: 85, sagittarius: 70, capricorn: 90, aquarius: 60, pisces: 95 },
  sagittarius: { aries: 90, taurus: 45, gemini: 85, cancer: 50, leo: 95, virgo: 50, libra: 80, scorpio: 70, sagittarius: 85, capricorn: 55, aquarius: 95, pisces: 65 },
  capricorn:   { aries: 45, taurus: 90, gemini: 60, cancer: 80, leo: 50, virgo: 95, libra: 60, scorpio: 90, sagittarius: 55, capricorn: 85, aquarius: 70, pisces: 80 },
  aquarius:    { aries: 85, taurus: 55, gemini: 95, cancer: 50, leo: 75, virgo: 65, libra: 90, scorpio: 60, sagittarius: 95, capricorn: 70, aquarius: 85, pisces: 75 },
  pisces:      { aries: 40, taurus: 80, gemini: 65, cancer: 95, leo: 55, virgo: 85, libra: 70, scorpio: 95, sagittarius: 65, capricorn: 80, aquarius: 75, pisces: 90 },
};

const SIGN_DETAILS: Record<string, { element: string; quality: string }> = {
  aries:       { element: 'Fire',  quality: 'Cardinal' },
  taurus:      { element: 'Earth', quality: 'Fixed'    },
  gemini:      { element: 'Air',   quality: 'Mutable'  },
  cancer:      { element: 'Water', quality: 'Cardinal' },
  leo:         { element: 'Fire',  quality: 'Fixed'    },
  virgo:       { element: 'Earth', quality: 'Mutable'  },
  libra:       { element: 'Air',   quality: 'Cardinal' },
  scorpio:     { element: 'Water', quality: 'Fixed'    },
  sagittarius: { element: 'Fire',  quality: 'Mutable'  },
  capricorn:   { element: 'Earth', quality: 'Cardinal' },
  aquarius:    { element: 'Air',   quality: 'Fixed'    },
  pisces:      { element: 'Water', quality: 'Mutable'  },
};

interface Person {
  name: string;
  date: string;
}

interface Result {
  score: number;
  s1: string;
  s2: string;
  d1: { element: string; quality: string };
  d2: { element: string; quality: string };
}

const getSign = (dateStr: string): string | null => {
  if (!dateStr) return null;
  const parts = dateStr.trim().split('/');
  if (parts.length !== 3) return null;
  const d = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const y = parseInt(parts[2], 10);
  if (isNaN(d) || isNaN(m) || isNaN(y)) return null;
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 2100) return null;

  const signs: { n: string; s: [number, number]; e: [number, number] }[] = [
    { n: 'capricorn',   s: [12, 22], e: [1,  19] },
    { n: 'aquarius',    s: [1,  20], e: [2,  18] },
    { n: 'pisces',      s: [2,  19], e: [3,  20] },
    { n: 'aries',       s: [3,  21], e: [4,  19] },
    { n: 'taurus',      s: [4,  20], e: [5,  20] },
    { n: 'gemini',      s: [5,  21], e: [6,  20] },
    { n: 'cancer',      s: [6,  21], e: [7,  22] },
    { n: 'leo',         s: [7,  23], e: [8,  22] },
    { n: 'virgo',       s: [8,  23], e: [9,  22] },
    { n: 'libra',       s: [9,  23], e: [10, 22] },
    { n: 'scorpio',     s: [10, 23], e: [11, 21] },
    { n: 'sagittarius', s: [11, 22], e: [12, 21] },
  ];

  const match = signs.find(
    (sg) => (m === sg.s[0] && d >= sg.s[1]) || (m === sg.e[0] && d <= sg.e[1])
  );
  return match ? match.n : 'capricorn';
};

const showAlert = (message: string) => {
  if (Platform.OS === 'web') {
    // Use a state-driven approach on web (handled via error state below)
    return;
  }
  Alert.alert('Invalid Date', message);
};

const Soulmate = () => {
  const [loading, setLoading]       = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [error, setError]           = useState('');
  const scrollY                     = useRef(new Animated.Value(0)).current;

  const [p1, setP1] = useState<Person>({ name: '', date: '' });
  const [p2, setP2] = useState<Person>({ name: '', date: '' });
  const [result, setResult] = useState<Result | null>(null);

  const calculate = () => {
    setError('');

    if (!p1.name.trim() || !p1.date.trim() || !p2.name.trim() || !p2.date.trim()) {
      const msg = 'Please fill in all fields before checking your cosmic bond.';
      setError(msg);
      if (Platform.OS !== 'web') Alert.alert('Missing Fields', msg);
      return;
    }

    const s1 = getSign(p1.date);
    const s2 = getSign(p2.date);

    if (!s1 || !s2) {
      const msg = 'Please enter valid dates in DD/MM/YYYY format (e.g. 25/03/1990).';
      setError(msg);
      if (Platform.OS !== 'web') Alert.alert('Invalid Date', msg);
      return;
    }

    setLoading(true);
    setShowResult(false);

    setTimeout(() => {
      const score = COMPATIBILITY_MATRIX[s1]?.[s2] ?? 50;
      setResult({
        score,
        s1,
        s2,
        d1: SIGN_DETAILS[s1],
        d2: SIGN_DETAILS[s2],
      });
      setLoading(false);
      setShowResult(true);
    }, 1500);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        <PageWrapper>
          <View style={styles.main}>

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>CELESTIAL BONDS</Text>
              </View>
              <Text style={styles.title}>
                SOULMATE <Text style={styles.italic}>COMPATIBILITY</Text>
              </Text>
              <Text style={styles.subtitle}>
                Analyze the energetic resonance between two souls and discover your cosmic bond.
              </Text>
            </View>

            {/* Input Section */}
            <View style={styles.inputSection}>
              <CompatibilityInput label="Person One" person={p1} onChange={setP1} color="#A855F7" />

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Heart size={isMobile ? 32 : 42} color="#f472b6" fill="#f472b6" />
                <View style={styles.dividerLine} />
              </View>

              <CompatibilityInput label="Person Two" person={p2} onChange={setP2} color="#f472b6" />
            </View>

            {/* Error Message */}
            {error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : null}

            {/* Action Button */}
            <TouchableOpacity
              style={[styles.btn, loading && { opacity: 0.6 }]}
              onPress={calculate}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>CHECK COSMIC BOND</Text>
              )}
            </TouchableOpacity>

            {/* Result Card */}
            {showResult && result ? (
              <View style={styles.resultCard}>
                <Sparkles
                  size={isMobile ? 24 : 32}
                  color="#f472b6"
                  style={{ marginBottom: 20 }}
                />
                <Text style={styles.matchScore}>{result.score}% Match</Text>
                <Text style={styles.matchNames}>
                  {(p1.name || '').toUpperCase()} &amp; {(p2.name || '').toUpperCase()}
                </Text>
                <Text style={styles.matchDesc}>
                  {result.score > 80
                    ? 'A powerful soulmate connection written in the stars.'
                    : 'A profound opportunity for spiritual growth and understanding.'}
                </Text>

                <View style={styles.detailsGrid}>
                  {result.d1 ? (
                    <View style={styles.detailBox}>
                      <Text style={styles.detailLabel}>{result.s1.toUpperCase()}</Text>
                      <Text style={styles.detailVal}>
                        {result.d1.element} • {result.d1.quality}
                      </Text>
                    </View>
                  ) : null}
                  {result.d2 ? (
                    <View style={styles.detailBox}>
                      <Text style={[styles.detailLabel, { color: '#f472b6' }]}>
                        {result.s2.toUpperCase()}
                      </Text>
                      <Text style={styles.detailVal}>
                        {result.d2.element} • {result.d2.quality}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}

          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

interface CompatibilityInputProps {
  label: string;
  person: Person;
  onChange: (p: Person) => void;
  color: string;
}

const CompatibilityInput = ({ label, person, onChange, color }: CompatibilityInputProps) => (
  <View style={[styles.card, { borderColor: color + '30' }]}>
    <Text style={[styles.label, { color }]}>{label.toUpperCase()}</Text>
    <TextInput
      style={styles.input}
      placeholder="Full Name"
      placeholderTextColor="#444"
      value={person.name}
      onChangeText={(t) => onChange({ ...person, name: t })}
      autoCorrect={false}
    />
    <TextInput
      style={styles.input}
      placeholder="DD/MM/YYYY"
      placeholderTextColor="#444"
      value={person.date}
      keyboardType="numbers-and-punctuation"
      onChangeText={(t) => onChange({ ...person, date: t })}
      maxLength={10}
      autoCorrect={false}
    />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  main: {
    paddingTop: isMobile ? 100 : 120,
    paddingHorizontal: isMobile ? 20 : '15%' as any,
    paddingBottom: 100,
  },

  // Header
  header: { alignItems: 'center', marginBottom: isMobile ? 30 : 50 },
  badge: {
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.4)',
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 30,
    marginBottom: 20,
  },
  badgeText: { color: '#A855F7', fontSize: 10, letterSpacing: 3, fontWeight: '900' },
  title: {
    fontSize: isMobile ? 36 : 60,
    color: '#fff',
    fontWeight: '900',
    letterSpacing: isMobile ? -1 : -2,
    textAlign: 'center',
  },
  italic: { fontStyle: 'italic', color: '#f472b6', fontWeight: '200' },
  subtitle: {
    color: '#94a3b8',
    textAlign: 'center',
    fontSize: isMobile ? 15 : 18,
    lineHeight: isMobile ? 24 : 28,
    marginTop: 15,
    maxWidth: isMobile ? ('100%' as any) : ('85%' as any),
  },

  // Inputs
  inputSection: { width: '100%', gap: 15 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: isMobile ? 20 : 35,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  label: { fontSize: 12, fontWeight: '900', letterSpacing: 3, marginBottom: 15 },
  input: {
    backgroundColor: '#000',
    color: '#fff',
    padding: isMobile ? 16 : 22,
    borderRadius: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#222',
    fontSize: isMobile ? 16 : 18,
    fontWeight: '600',
  },

  // Divider
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 5,
    gap: 15,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.05)' },

  // Error
  errorText: {
    color: '#f472b6',
    textAlign: 'center',
    fontSize: 14,
    marginTop: 12,
    lineHeight: 20,
  },

  // Button
  btn: {
    backgroundColor: '#A855F7',
    paddingVertical: isMobile ? 20 : 24,
    paddingHorizontal: 40,
    borderRadius: 20,
    marginTop: 30,
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#A855F7', shadowOpacity: 0.4, shadowRadius: 20 },
      android: { elevation: 8 },
      default: {},
    }),
  },
  btnText: { color: '#fff', fontWeight: '900', fontSize: 16, letterSpacing: 2 },

  // Result
  resultCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    width: '100%',
    marginTop: 40,
    borderRadius: isMobile ? 35 : 45,
    padding: isMobile ? 25 : 45,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(244, 114, 182, 0.2)',
  },
  matchScore: {
    fontSize: isMobile ? 54 : 84,
    fontWeight: '900',
    color: '#f472b6',
    letterSpacing: isMobile ? -2 : -4,
  },
  matchNames: {
    color: '#fff',
    fontSize: isMobile ? 18 : 24,
    fontWeight: '800',
    marginTop: 5,
    letterSpacing: 1,
    textAlign: 'center',
  },
  matchDesc: {
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 15,
    lineHeight: isMobile ? 24 : 30,
    fontSize: isMobile ? 15 : 18,
    fontWeight: '400',
  },
  detailsGrid: {
    flexDirection: isMobile ? 'column' : 'row',
    gap: isMobile ? 12 : 20,
    marginTop: 30,
    width: '100%',
  },
  detailBox: {
    flex: isMobile ? 0 : 1,
    backgroundColor: '#000',
    padding: isMobile ? 20 : 25,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#111',
  },
  detailLabel: {
    color: '#A855F7',
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 6,
    letterSpacing: 1,
  },
  detailVal: { color: '#94a3b8', fontSize: 13, fontWeight: '600' },
});

export default Soulmate;