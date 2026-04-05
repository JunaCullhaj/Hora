import React, { useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Skull, Flame, RefreshCw } from 'lucide-react-native';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isSmallDevice = SCREEN_WIDTH < 380;

const PlutoScreen = () => {
  const { signName } = useLocalSearchParams<{ signName: string }>();
  const scrollY = useRef(new Animated.Value(0)).current;

  const normalizeSign = (name?: string): keyof typeof plutoData => {
    if (!name) return 'Scorpio';
    const formatted = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    return (formatted in plutoData ? formatted : 'Scorpio') as keyof typeof plutoData;
  };

  const currentSign = normalizeSign(signName);
  const data = plutoData[currentSign];

  // --- MOLTEN EMBERS BACKGROUND ---
  const embers = useMemo(() => [...Array(15)].map((_, i) => ({
    id: i,
    x: Math.random() * SCREEN_WIDTH,
    y: Math.random() * SCREEN_HEIGHT,
    size: Math.random() * 3 + 1,
    opacity: new Animated.Value(0),
  })), []);

  useEffect(() => {
    embers.forEach(ember => {
      const animate = () => {
        Animated.sequence([
          Animated.timing(ember.opacity, { toValue: Math.random() * 0.6 + 0.2, duration: 2000 + Math.random() * 3000, useNativeDriver: true }),
          Animated.timing(ember.opacity, { toValue: 0, duration: 2000 + Math.random() * 3000, useNativeDriver: true }),
        ]).start(() => animate());
      };
      animate();
    });
  }, []);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      {/* Background Embers */}
      {embers.map(ember => (
        <Animated.View 
          key={ember.id} 
          style={[styles.ember, { 
            left: ember.x, 
            top: ember.y, 
            width: ember.size, 
            height: ember.size, 
            borderRadius: ember.size / 2,
            opacity: ember.opacity 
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

            {/* Header Section */}
            <View style={styles.header}>
              <Text style={styles.planetSymbol}>♇</Text>
              <Text style={styles.title}>PLUTO IN {currentSign.toUpperCase()}</Text>
              <Text style={styles.subtitle}>{data.description}</Text>

              <View style={styles.metaGrid}>
                <MetaItem label="POWER" value={data.power} />
                <MetaItem label="SHIFT" value={data.shift} />
                <MetaItem label="CORE" value={data.core} />
              </View>
            </View>

            {/* Essence Card */}
            <View style={styles.mainCard}>
              <View style={styles.cardHeader}>
                <RefreshCw color="#ea580c" size={20} />
                <Text style={styles.cardTitle}>The Phoenix Rising</Text>
              </View>
              <Text style={styles.essenceText}>{data.essence}</Text>
            </View>

            {/* Details Card */}
            <View style={styles.secondaryCard}>
              <ContentSection 
                Icon={Flame} 
                title="Internal Combustion" 
                text={data.combustion} 
                color="#ea580c" 
              />
              <View style={styles.separator} />
              <ContentSection 
                Icon={Skull} 
                title="Total Rebirth" 
                text={data.rebirth} 
                color="#94a3b8" 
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
  ember: { position: 'absolute', backgroundColor: '#7f1d1d' },
  scrollContent: { paddingBottom: 0 },
  
  main: {
    paddingTop: Platform.OS === 'ios' ? 110 : 90,
    paddingHorizontal: 20, // Mobile-optimized gutter
  },

  header: { alignItems: 'center', marginBottom: 30 },
  planetSymbol: { 
    fontSize: isSmallDevice ? 70 : 90, 
    color: '#991b1b', 
    marginBottom: 5,
    textShadowColor: 'rgba(234, 88, 12, 0.4)',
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
    color: 'rgba(234, 88, 12, 0.6)', 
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
  metaLabel: { color: '#ea580c', fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 2 },
  metaValue: { color: '#fff', fontSize: 13, fontWeight: '600' },

  mainCard: { 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 20, 
    padding: 20, 
    borderWidth: 1, 
    borderColor: 'rgba(127, 29, 29, 0.2)',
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
    backgroundColor: 'rgba(127, 29, 29, 0.1)', 
    borderWidth: 1, 
    borderColor: 'rgba(127, 29, 29, 0.2)',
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
const plutoData = {
  Aries: {
    description: "The Primal Disruptor", power: "Violent", shift: "Instant", core: "Raw",
    essence: "Pluto in Aries represents the absolute destruction of the old self to make way for the ultimate pioneer. This is a generation of atomic-level self-will.",
    combustion: "Your internal drive is a volcanic eruption. You do not simmer or wait for permission; you explode into being.",
    rebirth: "Total rebirth occurs through the annihilation of hesitation. You rise from the ashes as a singular force of nature."
  },
  Taurus: {
    description: "The Material Transformer", power: "Solid", shift: "Tectonic", core: "Wealth",
    essence: "Pluto in Taurus revolutionizes the very concept of value and the physical earth. It is the mastery of matter.",
    combustion: "Your drive is slow, heavy, and inescapable. Like the movement of tectonic plates, you build pressure beneath the surface.",
    rebirth: "You rise by letting go of the need to possess. Your true power is found when you realize stability is internal."
  },
  Gemini: {
    description: "The Information Overlord", power: "Cerebral", shift: "Vibrational", core: "Data",
    essence: "Pluto in Gemini marks the death of the singular truth. This is the generation that dismantled old ways of thinking.",
    combustion: "Your drive is a high-frequency vibration. You process power through the lens of intelligence and dual navigation.",
    rebirth: "Rebirth is a mental evolution. You shed old ideologies like dry skin, finding power in the narrative architect."
  },
  Cancer: {
    description: "The Ancestral Phoenix", power: "Genetic", shift: "Tidal", core: "Lineage",
    essence: "Pluto in Cancer represents the profound transformation of the home, the nation, and the DNA itself.",
    combustion: "Your drive is a subterranean tide. You are fueled by a fierce, protective instinct that will burn down the world to save the 'nest.'",
    rebirth: "Rebirth occurs through the healing of inherited trauma. You transform vulnerability into an impenetrable fortress."
  },
  Leo: {
    description: "The Sovereign Catalyst", power: "Egoic", shift: "Dramatic", core: "Genius",
    essence: "Pluto in Leo is the generation of the 'Atomic Ego.' It represents a profound shift in how the individual expresses authority.",
    combustion: "Your drive is a radiant, sometimes overwhelming need to be the center of your own universe.",
    rebirth: "Total rebirth involves the death of the ego for the sake of the spirit. You rise when your royalty is a natural state."
  },
  Virgo: {
    description: "The Systemic Healer", power: "Holistic", shift: "Molecular", core: "Purification",
    essence: "Pluto in Virgo revolutionizes work, health, and the micro-details of existence. You are the alchemist of the mundane.",
    combustion: "Your drive is a cold, focused laser. You process power through analysis and the ruthless removal of the 'broken.'",
    rebirth: "Rebirth occurs through the purification of the self. You rise when you realize you are a functional part of the cosmic machine."
  },
  Libra: {
    description: "The Relational Destroyer", power: "Social", shift: "Balanced", core: "Justice",
    essence: "Pluto in Libra marks the total transformation of relationships and social contracts. You are here to build a new justice.",
    combustion: "Your drive is a diplomatic storm. You process power through the mirrors of your partnerships, seeking absolute truth.",
    rebirth: "Total rebirth involves the evolution of equality. You rise when the shadow of the relationship is fully integrated."
  },
  Scorpio: {
    description: "The Sovereign Shadow", power: "Absolute", shift: "Visceral", core: "Unyielding",
    essence: "Pluto is at home in Scorpio, operating at its most lethal frequency. You are the masters of the shadow.",
    combustion: "Your internal drive is a subterranean pressure. You possess a visceral intensity that others can feel but rarely describe.",
    rebirth: "Rebirth is your natural state. You find absolute power in your ability to 'die' a thousand deaths and emerge evolved."
  },
  Sagittarius: {
    description: "The Truth Hunter", power: "Expansive", shift: "Philosophical", core: "Global",
    essence: "Pluto in Sagittarius transforms the landscape of faith and the global horizon. Your power is the destruction of mental borders.",
    combustion: "Your drive is an unquenchable fire. You are fueled by the need to explore the furthest reaches of the human experience.",
    rebirth: "Rebirth occurs through the discovery of a universal law. You shed old belief systems like obsolete maps."
  },
  Capricorn: {
    description: "The Institutional Hacker", power: "Structural", shift: "Tectonic", core: "Legacy",
    essence: "Pluto in Capricorn represents the clinical dismantling of the world's bones—government, finance, and corporate power.",
    combustion: "Your drive is a slow-motion tectonic shift. You do not seek temporary status; you seek an eternal legacy.",
    rebirth: "Total rebirth involves the transformation of authority. You rise as the sovereign of your own destiny."
  },
  Aquarius: {
    description: "The Network Alchemist", power: "Electric", shift: "Collective", core: "Evolutionary",
    essence: "Pluto in Aquarius marks the transformation of the collective, technology, and the very concept of humanity.",
    combustion: "Your drive is a high-frequency vibration. You process power through the group and radical innovation.",
    rebirth: "Rebirth is a collective experience. You rise when you liberate your mind from the social architecture of the past."
  },
  Pisces: {
    description: "The Spiritual Empath", power: "Infinite", shift: "Dissolving", core: "Sacrifice",
    essence: "Pluto in Pisces represents the total dissolution of the material world for the sake of the spirit.",
    combustion: "Your drive is a nebulous, oceanic force. You do not fight power; you dissolve it through surrender.",
    rebirth: "Total rebirth is the ultimate surrender. You rise with a heart that encompasses all things."
  }
};

export default PlutoScreen;