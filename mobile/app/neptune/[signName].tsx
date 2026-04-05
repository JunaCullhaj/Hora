import React, { useEffect, useRef, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Animated, 
  Dimensions, 
  Platform 
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Waves, Eye, Moon as MoonIcon } from 'lucide-react-native';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isSmallDevice = SCREEN_WIDTH < 380;

const NeptuneScreen = () => {
  const { signName } = useLocalSearchParams<{ signName: string }>();
  const scrollY = useRef(new Animated.Value(0)).current;

  const normalizeSign = (name?: string): keyof typeof neptuneData => {
    if (!name) return 'Pisces';
    const formatted = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    return (formatted in neptuneData ? (formatted as keyof typeof neptuneData) : 'Pisces');
  };

  const currentSign = normalizeSign(signName);
  const data = neptuneData[currentSign];

  // --- MIST PARTICLES (Emerald/Teal) ---
  const particles = useMemo(() => [...Array(15)].map((_, i) => ({
    id: i,
    x: new Animated.Value(Math.random() * SCREEN_WIDTH),
    y: new Animated.Value(Math.random() * SCREEN_HEIGHT),
    size: Math.random() * 4 + 2,
    opacity: new Animated.Value(Math.random() * 0.3),
  })), []);

  useEffect(() => {
    particles.forEach(p => {
      const move = () => {
        Animated.parallel([
          Animated.timing(p.x, { toValue: Math.random() * SCREEN_WIDTH, duration: 10000 + Math.random() * 10000, useNativeDriver: true }),
          Animated.timing(p.y, { toValue: Math.random() * SCREEN_HEIGHT, duration: 10000 + Math.random() * 10000, useNativeDriver: true }),
          Animated.sequence([
            Animated.timing(p.opacity, { toValue: 0.4, duration: 5000, useNativeDriver: true }),
            Animated.timing(p.opacity, { toValue: 0.1, duration: 5000, useNativeDriver: true }),
          ])
        ]).start(() => move());
      };
      move();
    });
  }, []);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      {/* Background Layer */}
      {particles.map(p => (
        <Animated.View 
          key={p.id} 
          style={[styles.particle, { 
            transform: [{ translateX: p.x }, { translateY: p.y }],
            width: p.size, 
            height: p.size, 
            opacity: p.opacity 
          }]} 
        />
      ))}

      <Animated.ScrollView 
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <PageWrapper>
          <View style={styles.main}>

            {/* Hero Section */}
            <View style={styles.header}>
              <Text style={styles.planetSymbol}>♆</Text>
              <Text style={styles.title}>NEPTUNE IN {currentSign.toUpperCase()}</Text>
              <Text style={styles.subtitle}>{data.description}</Text>

              <View style={styles.metaGrid}>
                <MetaItem label="VISION" value={data.vision} />
                <MetaItem label="DEPTH" value={data.depth} />
                <MetaItem label="SOUL" value={data.soul} />
              </View>
            </View>

            {/* Essence Card */}
            <View style={styles.mainCard}>
              <View style={styles.cardHeader}>
                <Waves color="#34d399" size={20} />
                <Text style={styles.cardTitle}>The Veil of Illusion</Text>
              </View>
              <Text style={styles.essenceText}>{data.essence}</Text>
            </View>

            {/* Details Card */}
            <View style={styles.secondaryCard}>
              <ContentSection 
                Icon={Eye} 
                title="Intuitive Reach" 
                text={data.reach} 
                color="#34d399" 
              />
              <View style={styles.separator} />
              <ContentSection 
                Icon={MoonIcon} 
                title="Spiritual Escape" 
                text={data.escape} 
                color="#6ee7b7" 
              />
            </View>
            
            <View style={{ height: 60 }} />
          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

// --- SUB-COMPONENTS ---
const MetaItem = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.metaBox}>
    <Text style={styles.metaLabel}>{label}</Text>
    <Text style={styles.metaValue}>{value}</Text>
  </View>
);

const ContentSection = ({ Icon, title, text, color }: any) => (
  <View style={styles.sectionRow}>
    <View style={styles.iconCircle}>
      <Icon size={20} color={color} />
    </View>
    <View style={styles.sectionContent}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionText}>{text}</Text>
    </View>
  </View>
);

// --- STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  particle: { position: 'absolute', backgroundColor: '#34d399', borderRadius: 10 },
  scrollContent: { paddingBottom: 0 },
  
  main: {
    paddingTop: Platform.OS === 'ios' ? 110 : 90,
    paddingHorizontal: 20, // Mobile-responsive padding
  },

  header: { alignItems: 'center', marginBottom: 30 },
  planetSymbol: { 
    fontSize: isSmallDevice ? 70 : 90, 
    color: '#065f46', 
    marginBottom: 5,
    textShadowColor: 'rgba(52, 211, 153, 0.4)',
    textShadowRadius: 20,
  },
  title: { 
    fontSize: isSmallDevice ? 24 : 28, 
    fontWeight: 'bold', 
    color: '#fff', 
    letterSpacing: 1.5, 
    textAlign: 'center' 
  },
  subtitle: { 
    color: 'rgba(52, 211, 153, 0.6)', 
    fontStyle: 'italic', 
    marginTop: 6, 
    fontSize: 16, 
    textAlign: 'center' 
  },

  metaGrid: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    width: '100%', 
    marginTop: 25,
    gap: 8 
  },
  metaBox: { 
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.03)', 
    borderRadius: 12, 
    paddingVertical: 12, 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  metaLabel: { color: '#34d399', fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 2 },
  metaValue: { color: '#fff', fontSize: 13, fontWeight: '600' },

  mainCard: { 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 20, 
    padding: 20, 
    borderWidth: 1, 
    borderColor: 'rgba(52, 211, 153, 0.2)',
    marginBottom: 20
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardTitle: { color: '#F1F5F9', fontSize: 18, fontWeight: 'bold', marginLeft: 10 },
  essenceText: { color: '#CBD5E1', fontSize: 15, lineHeight: 24, fontWeight: '300' },

  secondaryCard: { 
    backgroundColor: 'rgba(255,255,255,0.02)', 
    borderRadius: 20, 
    padding: 20, 
  },
  sectionRow: { flexDirection: 'row', alignItems: 'flex-start' },
  iconCircle: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    backgroundColor: 'rgba(52, 211, 153, 0.1)', 
    borderWidth: 1, 
    borderColor: 'rgba(52, 211, 153, 0.2)',
    justifyContent: 'center', 
    alignItems: 'center',
    marginRight: 14
  },
  sectionContent: { flex: 1 },
  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: '600', marginBottom: 4 },
  sectionText: { color: 'rgba(255,255,255,0.6)', fontSize: 14, lineHeight: 20 },
  separator: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginVertical: 20 },
});

// --- DATA SOURCE ---
const neptuneData = {
  Aries: {
    description: "The Spiritual Pioneer", vision: "Fearless", depth: "Fiery", soul: "Active",
    essence: "Neptune in Aries represents a generation that dreams of radical new beginnings and the spiritualization of the Will. Here, the boundaries of the 'Self' dissolve not into passive meditation, but into a fiery desire for spiritual conquest.",
    reach: "Your psychic sensitivity is tuned to the frequency of raw energy and impulse. You sense the spark before the fire.",
    escape: "You find sanctuary in high-intensity, immersive experiences that blur the line between body and spirit."
  },
  Taurus: {
    description: "The Eden Architect", vision: "Earthly", depth: "Grounded", soul: "Sensual",
    essence: "Neptune in Taurus dreams of a physical paradise—a literal 'Heaven on Earth.' This generation seeks to dissolve the cold reality of economics into a world of shared beauty and environmental sanctity.",
    reach: "Your psychic reach is deeply sensory. You feel the subtle vibrations of the environment and the health of the land.",
    escape: "You find sanctuary in the profound silence of the natural world, organic textures, and the rhythm of the seasons."
  },
  Gemini: {
    description: "The Etheric Weaver", vision: "Vibrational", depth: "Mental", soul: "Versatile",
    essence: "Neptune in Gemini dissolves the boundaries between different schools of thought. This generation seeks transcendence through the realization that all knowledge is a single, interconnected web of vibration.",
    reach: "Your psychic sensitivity is tuned to the literal 'airwaves' and collective thought-forms circulating in the global mind.",
    escape: "You find sanctuary in the shimmering oceans of literature, abstract poetry, and the fluid exchange of ideas."
  },
  Cancer: {
    description: "The Ancestral Dreamer", vision: "Nurturing", depth: "Oceanic", soul: "Protective",
    essence: "Neptune in Cancer represents a generation that seeks to merge with the collective soul of the tribe. Here, the dream is one of total, unconditional emotional belonging and the healing of heritage.",
    reach: "Your sensitivity is tuned to the frequency of home, heritage, and the subterranean currents of ancestral memory.",
    escape: "You find sanctuary in nostalgia, the literal sea, and the emotional fortress of a spiritually aligned home."
  },
  Leo: {
    description: "The Solar Mystic", vision: "Glorious", depth: "Radiant", soul: "Expressive",
    essence: "Neptune in Leo dreams of the ultimate creative apotheosis. This generation seeks to dissolve the ego by inflating it until it encompasses the entire Universe in a radiant act of inspired love.",
    reach: "Your psychic reach is tuned to charisma and the collective's deep-seated desire for divine inspiration and play.",
    escape: "You find sanctuary in the theater of the mind, grand visionary artistic projects, and the heat of creative flow."
  },
  Virgo: {
    description: "The Sacred Servant", vision: "Precise", depth: "Atomic", soul: "Diligent",
    essence: "Neptune in Virgo dreams of a perfect, healed world. This generation seeks to dissolve chaos through the alchemy of 'Sacred Order,' service, and the spiritualization of the mundane.",
    reach: "Your sensitivity is tuned to the frequency of the 'broken' and the macro-biological rhythms of the physical body.",
    escape: "You find sanctuary in the meditative rhythm of technical work, the healing arts, and holistic purification."
  },
  Libra: {
    description: "The Harmonious Veil", vision: "Idealistic", depth: "Relational", soul: "Diplomatic",
    essence: "Neptune in Libra dreams of the perfect soul-merging union. This generation seeks to dissolve boundaries through radical peace, aesthetic excellence, and the spiritualization of justice.",
    reach: "Your psychic reach is tuned to social dynamics and the unspoken, delicate balance of power within human connections.",
    escape: "You find sanctuary in high art, classical music, and the transcendental ideal of the 'Divine Other.'"
  },
  Scorpio: {
    description: "The Occult Voyager", vision: "Penetrating", depth: "Bottomless", soul: "Transmutative",
    essence: "Neptune in Scorpio seeks to dissolve the boundaries between Life and Death. This is the dream of total transformation through the fearless exploration of the hidden and the taboo.",
    reach: "Your psychic sensitivity is tuned to secrets, power dynamics, and subterranean shifts in the collective psyche.",
    escape: "You find sanctuary in deep psychological work, the occult, and intense experiences of 'Ego Death' and rebirth."
  },
  Sagittarius: {
    description: "The Cosmic Nomad", vision: "Expansive", depth: "Limitless", soul: "Philosophical",
    essence: "Neptune in Sagittarius dreams of a single Universal Truth that transcends all physical borders. This is the dream of the 'Infinite Journey' and the spiritualization of faith.",
    reach: "Your psychic reach is tuned to prophecy and the long-term direction of human and spiritual evolution.",
    escape: "You find sanctuary in physical travel, far-reaching philosophical exploration, and the wisdom of foreign cultures."
  },
  Capricorn: {
    description: "The Structural Mystic", vision: "Disciplined", depth: "Crystalline", soul: "Responsible",
    essence: "Neptune in Capricorn represents the spiritualization of the 'System.' This generation dreams of a society where integrity, authority, and spirit are woven into a single structure.",
    reach: "Your sensitivity is tuned to the frequency of time, history, and the literal bones of the earth and its institutions.",
    escape: "You find sanctuary in the mountains, intentional silence, and the pursuit of long-term, spiritual mastery."
  },
  Aquarius: {
    description: "The Techno-Visionary", vision: "Electric", depth: "Networked", soul: "Humanitarian",
    essence: "Neptune in Aquarius dreams of the collective awakening. You seek to dissolve the separate ego into the power of the Global Tribe and the shimmering digital ether of the future.",
    reach: "Your psychic reach is tuned to future timelines and the high-frequency trends of the collective mind.",
    escape: "You find sanctuary in science fiction, radical humanitarian movements, and the vastness of the 'Cloud.'"
  },
  Pisces: {
    description: "The Infinite Empath", vision: "Dissolving", depth: "Bottomless", soul: "Universal",
    essence: "Neptune is at home here. The dream is the total dissolution of the separate self into the Oneness of the Universe. You are the psychic anchor for global compassion.",
    reach: "Your psychic reach is boundless. You sense the suffering and the joy of the entire world as if it were your own.",
    escape: "You find sanctuary in deep meditation, wordless music, and the silent oceans of your own vast inner mind."
  }
};

export default NeptuneScreen;