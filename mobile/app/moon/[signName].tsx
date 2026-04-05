import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Waves, Anchor, Sparkle, ArrowLeft } from 'lucide-react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

const MoonScreen = () => {
  const { signName } = useLocalSearchParams<{ signName: string }>();
  const router = useRouter();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [loading, setLoading] = useState(false);

  // --- ANIMATION STATE ---
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const stars = useRef(
    Array.from({ length: isMobile ? 20 : 40 }).map(() => ({
      x: Math.random() * SCREEN_WIDTH,
      y: Math.random() * SCREEN_HEIGHT,
      size: Math.random() * 3,
      opacity: new Animated.Value(Math.random()),
    }))
  ).current;

  const moonSign = (signName || 'Cancer').charAt(0).toUpperCase() + (signName || 'Cancer').slice(1).toLowerCase();

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#818cf8" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      <Animated.ScrollView 
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollPadding}
        showsVerticalScrollIndicator={false}
      >
        <PageWrapper>
          <View style={styles.main}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={isMobile ? 18 : 20} color="#818cf8" />
              <Text style={styles.backText}>BACK TO NATAL CHART</Text>
            </TouchableOpacity>

            <View style={styles.hero}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>THE EMOTIONAL CORE</Text>
              </View>
              <Animated.Text style={[styles.emoji, { transform: [{ translateY: bounceAnim }] }]}>
                {getMoonEmoji(moonSign)}
              </Animated.Text>
              <Text style={styles.title}>{moonSign.toUpperCase()} MOON</Text>
              <Text style={styles.introText}>
                The Moon governs your private self, your instincts, and how you nurture your inner world.
              </Text>
            </View>

            <View style={styles.panelContainer}>
              <GlassPanel icon={<Waves size={isMobile ? 24 : 28} color="#818cf8" />} title="Inner Landscape">
                <Text style={styles.bodyText}>{getMoonSignDescription(moonSign)}</Text>
                <View style={styles.traitGrid}>
                  <TraitItem label="Needs" value={getMoonSignNeeds(moonSign)} />
                  <TraitItem label="Style" value={getMoonSignStyle(moonSign)} />
                  <TraitItem label="Element" value={getMoonSignElement(moonSign)} />
                </View>
              </GlassPanel>

              <GlassPanel icon={<Anchor size={isMobile ? 24 : 28} color="#818cf8" />} title="Emotional Habits">
                <Text style={styles.bodyText}>{getMoonSignHabits(moonSign)}</Text>
              </GlassPanel>

              <GlassPanel icon={<Sparkle size={isMobile ? 24 : 28} color="#818cf8" />} title="Self Nurturing">
                <Text style={styles.bodyText}>{getMoonSignNurture(moonSign)}</Text>
              </GlassPanel>
            </View>
          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

// --- SUB-COMPONENTS ---
const GlassPanel = ({ icon, title, children }: any) => (
  <View style={styles.glassPanel}>
    <View style={styles.panelHeader}>
      {icon}
      <Text style={styles.panelTitle}>{title}</Text>
    </View>
    {children}
  </View>
);

const TraitItem = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.traitBox}>
    <Text style={styles.traitLabel}>{label}</Text>
    <Text style={styles.traitValue}>{value}</Text>
  </View>
);

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#030308' },
  centered: { flex: 1, backgroundColor: '#030308', justifyContent: 'center', alignItems: 'center' },
  scrollPadding: { paddingBottom: 0 },
  
  main: { 
    paddingTop: isMobile ? 110 : 140, 
    paddingHorizontal: isMobile ? 20 : '5%',
    marginBottom: 40
  },

  backButton: { flexDirection: 'row', alignItems: 'center', marginBottom: isMobile ? 30 : 40, gap: 10 },
  backText: { color: '#818cf8', fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  
  hero: { alignItems: 'center', marginBottom: isMobile ? 40 : 60 },
  badge: { 
    borderWidth: 1, 
    borderColor: 'rgba(129, 140, 248, 0.4)', 
    backgroundColor: 'rgba(129, 140, 248, 0.1)', 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderRadius: 30, 
    marginBottom: 20 
  },
  badgeText: { color: '#818cf8', fontSize: 9, letterSpacing: 2, fontWeight: '900' },
  
  emoji: { 
    fontSize: isMobile ? 70 : 100, 
    marginBottom: 10, 
    textShadowColor: 'rgba(129, 140, 248, 0.5)', 
    textShadowRadius: 15 
  },
  title: { 
    fontSize: isMobile ? 38 : 64, 
    fontWeight: '900', 
    color: '#fff', 
    textAlign: 'center', 
    letterSpacing: isMobile ? -1 : -2 
  },
  introText: { 
    color: 'rgba(255,255,255,0.6)', 
    textAlign: 'center', 
    marginTop: 20, 
    fontSize: isMobile ? 16 : 20, 
    lineHeight: isMobile ? 26 : 32, 
    fontWeight: '400',
    maxWidth: '95%'
  },

  panelContainer: { gap: 20 },
  glassPanel: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: isMobile ? 30 : 40,
    padding: isMobile ? 25 : 40,
    borderWidth: 1,
    borderColor: 'rgba(129, 140, 248, 0.2)',
  },
  panelHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, gap: 12 },
  panelTitle: { color: '#fbbf24', fontSize: isMobile ? 22 : 28, fontWeight: '900', letterSpacing: 0.5 },
  bodyText: { color: 'rgba(245, 245, 245, 0.85)', fontSize: isMobile ? 15 : 18, lineHeight: isMobile ? 26 : 30, fontWeight: '400' },

  traitGrid: { 
    flexDirection: isMobile ? 'column' : 'row', 
    justifyContent: 'space-between', 
    marginTop: 25, 
    gap: 12 
  },
  traitBox: { 
    flex: isMobile ? 0 : 1,
    backgroundColor: 'rgba(255,255,255,0.03)', 
    borderRadius: 15, 
    padding: 12, 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  traitLabel: { color: '#818cf8', fontSize: 9, fontWeight: '900', marginBottom: 4, letterSpacing: 1, textTransform: 'uppercase' },
  traitValue: { color: '#fff', fontSize: 14, fontWeight: '800' },
});

// --- HELPER DATA ---
const MOON_PHASES = { Aries: '🌑', Taurus: '🌒', Gemini: '🌓', Cancer: '🌔', Leo: '🌕', Virgo: '🌖', Libra: '🌗', Scorpio: '🌘', Sagittarius: '🌙', Capricorn: '🪐', Aquarius: '☄️', Pisces: '🌊' };
const MOON_DESCRIPTIONS = { 
  Aries: "With a Moon in Aries, your emotional architecture is built for speed and impact. You process the world through a lens of 'firstness,' where feelings are experienced as sudden, electric surges of energy.",
  Taurus: "With a Moon in Taurus, your emotions are an ancient, fertile earth. You find your center through the tangible—the weight of a blanket, the scent of the rain, the reliability of a routine.",
  Gemini: "With a Moon in Gemini, your emotions are a kaleidoscopic network of ideas. You translate feelings into language, seeking to understand the 'why' behind every mood.",
  Cancer: "The Moon is at home in Cancer, its own domicile. Your emotions are vast and tidal, governed by the lunar cycles. You possess a psychic-like sensitivity to your environment.",
  Leo: "With a Moon in Leo, your heart is a radiant sun. Your emotions are warm, grand, and demand a certain level of theatrical expression. You feel most secure when you are appreciated.",
  Virgo: "With a Moon in Virgo, your emotions are refined through the lens of service and order. You process feelings by analyzing them into smaller, manageable parts.",
  Libra: "With a Moon in Libra, your emotions seek the grace of the scales. You process your feelings through the 'Other,' finding your center in partnership and aesthetic harmony.",
  Scorpio: "With a Moon in Scorpio, your emotions are a deep, subterranean ocean of alchemical power. You feel with a profound intensity that others can sense but rarely understand.",
  Sagittarius: "With a Moon in Sagittarius, your emotions are a vast, unmapped horizon. You find security in freedom and the ability to expand your mind through adventure.",
  Capricorn: "With a Moon in Capricorn, your emotions are a mountain peak—solitary, ambitious, and enduring. You find safety in structure, achievement, and the ability to provide.",
  Aquarius: "With a Moon in Aquarius, your emotions are detached, electric, and humanitarian. You process feelings through the lens of logic and the collective good.",
  Pisces: "With a Moon in Pisces, your emotions are a boundaryless sea of empathy and dreams. Your inner world is a poetic landscape where reality and the divine are beautifully blurred.",};
const MOON_TRAITS = { 
  Aries: { needs: 'Challenge', style: 'Impulsive', element: 'Fire' },
  Taurus: { needs: 'Stability', style: 'Sensual', element: 'Earth' },
  Gemini: { needs: 'Stimulation', style: 'Cerebral', element: 'Air' },
  Cancer: { needs: 'Belonging', style: 'Intuitive', element: 'Water' },
  Leo: { needs: 'Admiration', style: 'Radiant', element: 'Fire' },
  Virgo: { needs: 'Utility', style: 'Discriminating', element: 'Earth' },
  Libra: { needs: 'Equilibrium', style: 'Diplomatic', element: 'Air' },
  Scorpio: { needs: 'Intimacy', style: 'Magnetic', element: 'Water' },
  Sagittarius: { needs: 'Expansion', style: 'Wandering', element: 'Fire' },
  Capricorn: { needs: 'Respect', style: 'Stoic', element: 'Earth' },
  Aquarius: { needs: 'Autonomy', style: 'Unorthodox', element: 'Air' },
  Pisces: { needs: 'Tranquility', style: 'Ethereal', element: 'Water' }};
const MOON_HABITS = { 
  Aries: 'Your emotional habit is one of "Instant Combustion." You process feelings in explosive bursts. Calibration is found through intense physical exertion.',
  Taurus: 'You are an architect of "Sensory Preservation." You seek emotional safety through the familiar. You find balance by grounding yourself in nature.',
  Gemini: 'Your habit is "Intellectual Displacement." You tend to narrate your feelings rather than feeling them. You need a constant rotation of mental outlets.',
  Cancer: 'Your habit is "Lunar Fluctuating Retreat." You experience the world in tidal waves, instinctively pulling back into your psychic "shell" when harsh.',
  Leo: 'Your habit is "Creative Externalization." When stressed, you may amplify your pain to ensure it is validated. Joy is your most rebellious act of survival.',
  Virgo: 'Your habit is "Systemic Refinement." You process chaos by breaking it down into a to-do list. Calibration occurs when you translate energy into service.',
  Libra: 'Your habit is "Relational Mirroring." You calibrate your internal temperature based on others. You need to periodically decouple your identity from others.',
  Scorpio: 'Your habit is "Subterranean Intensity." You become a silent observer when stressed. You find power in the "shedding"—the willingness to burn away old feelings.',
  Sagittarius: 'Your habit is "Philosophical Escape." You view heavy-lifting as a cage. Your heart is nurtured by travel and the belief that every crisis is a lesson.',
  Capricorn: 'Your habit is "Structural Stoicism." You treat emotions like a legacy—valuing endurance. Calibration requires acknowledging that vulnerability isn\'t failure.',
  Aquarius: 'Your habit is "Cerebral Detachment." You view your own emotions as a scientific experiment. You find safety in your uniqueness and your "tribe."',
  Pisces: 'Your habit is "Psychic Diffusion." You lack traditional boundaries. To calibrate, you must practice "psychic hygiene"—regularly clearing out debris.' };
const MOON_NURTURE = { 
  Aries: 'Engage in "Physical Catharsis." Your soul requires proof of its own strength. Ritualize self-care through high-intensity movement or starting new projects.',
  Taurus: 'Seek "Somatosensory Stability." Ritualize peace by grounding your body—plant feet in soil or invest in tactile luxuries like high-grade linens.',
  Gemini: 'Thrive on "Cerebral Fluidity." Keep three different books on your nightstand or drive to a zip code you’ve never explored. Curiosity has no consequences here.',
  Cancer: 'Requires "Domestic Sanctity." Creating a "Safe House" environment is key. Submerging yourself in water is your primary medicine for emotional debris.',
  Leo: 'Needs "Creative Sovereignty." Buy yourself something gold or host a small gathering where you are seen. You are the protagonist of your own story.',
  Virgo: 'The "Art of Refinement." Find anchors in the quiet devotion to order. Practice radical self-compassion; being "under construction" is a sacred state.',
  Libra: 'Requires "Aesthetic Equilibrium." Fresh flowers and soft lighting are necessities for your nervous system. Learn to find harmony within your own company.',
  Scorpio: 'Needs "Sacred Privacy." Allow your old versions to "die" so the phoenix can emerge. Dive into shadow work or engage in deep psychological reflection.',
  Sagittarius: 'The "Horizon of Possibility." Book a spontaneous flight or get lost in a library of ancient philosophy. Your freedom is a permanent state of being.',
  Capricorn: 'Focus on "Legacy Building." Plan your next five-year legacy in total silence. You are the authority of your own life; stop being the rock for everyone else.',
  Aquarius: 'Seek "Technological Detachment." Find your cosmic tribe. Your "weirdness" is actually your greatest contribution to the collective evolution.',
  Pisces: 'Practice "Ethereal Dissolution." Meditate to ambient frequencies or sit in silence by water. Let the material world fade away to reconnect with the flow.' };

export const getMoonEmoji = (sign: string) => MOON_PHASES[sign as keyof typeof MOON_PHASES] || '🌙';
export const getMoonSignDescription = (sign: string) => MOON_DESCRIPTIONS[sign as keyof typeof MOON_DESCRIPTIONS] || '...';
export const getMoonSignNeeds = (sign: string) => MOON_TRAITS[sign as keyof typeof MOON_TRAITS]?.needs || '...';
export const getMoonSignStyle = (sign: string) => MOON_TRAITS[sign as keyof typeof MOON_TRAITS]?.style || '...';
export const getMoonSignElement = (sign: string) => MOON_TRAITS[sign as keyof typeof MOON_TRAITS]?.element || '...';
export const getMoonSignHabits = (sign: string) => MOON_HABITS[sign as keyof typeof MOON_HABITS] || '...';
export const getMoonSignNurture = (sign: string) => MOON_NURTURE[sign as keyof typeof MOON_NURTURE] || '...';

export default MoonScreen;