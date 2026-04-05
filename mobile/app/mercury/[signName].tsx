import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  Animated, 
  StyleSheet, 
  Dimensions, 
  Platform
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Brain, MessageSquare, Share2 } from 'lucide-react-native';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isSmallDevice = SCREEN_WIDTH < 380;

const MercuryScreen = () => {
  const { signName } = useLocalSearchParams<{ signName: string }>();
  const scrollY = useRef(new Animated.Value(0)).current;

  const normalizeSign = (name: string | string[] | undefined) => {
    if (!name || Array.isArray(name)) return 'Gemini';
    const formatted = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    return mercuryData[formatted] ? formatted : 'Gemini';
  };

  const mercurySign = normalizeSign(signName);
  const currentData = mercuryData[mercurySign];

  // --- NEURAL PARTICLES ---
  const particles = useRef(
    Array.from({ length: 20 }).map(() => ({
      x: new Animated.Value(Math.random() * SCREEN_WIDTH),
      y: new Animated.Value(Math.random() * SCREEN_HEIGHT),
      opacity: new Animated.Value(Math.random()),
    }))
  ).current;

  useEffect(() => {
    particles.forEach(p => {
      const animate = () => {
        Animated.parallel([
          Animated.timing(p.x, {
            toValue: Math.random() * SCREEN_WIDTH,
            duration: 10000 + Math.random() * 5000,
            useNativeDriver: true,
          }),
          Animated.timing(p.y, {
            toValue: Math.random() * SCREEN_HEIGHT,
            duration: 10000 + Math.random() * 5000,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(p.opacity, { toValue: 0.6, duration: 2000, useNativeDriver: true }),
            Animated.timing(p.opacity, { toValue: 0.1, duration: 2000, useNativeDriver: true }),
          ])
        ]).start(() => animate());
      };
      animate();
    });
  }, []);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      {/* Background Particles */}
      {particles.map((p, i) => (
        <Animated.View 
          key={i} 
          style={[styles.particle, { 
            transform: [{ translateX: p.x }, { translateY: p.y }],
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

            {/* Header Section */}
            <View style={styles.header}>
              <Text style={styles.mercuryGlyph}>☿</Text>
              <Text style={styles.title}>MERCURY IN {mercurySign.toUpperCase()}</Text>
              <Text style={styles.subtitle}>{currentData.description}</Text>
              
              <View style={styles.metaGrid}>
                <MetaItem label="MIND" value={currentData.mind} />
                <MetaItem label="VOICE" value={currentData.voice} />
                <MetaItem label="LOGIC" value={currentData.logic} />
              </View>
            </View>

            {/* Essence Card */}
            <View style={styles.mainCard}>
              <View style={styles.cardHeader}>
                <Brain size={22} color="#94A3B8" />
                <Text style={styles.cardTitle}>The Cognitive Blueprint</Text>
              </View>
              <Text style={styles.essenceText}>{currentData.essence}</Text>
            </View>

            {/* Content Sections Card */}
            <View style={styles.secondaryCard}>
              <ContentSection 
                Icon={MessageSquare} 
                title="Communication" 
                text={currentData.comm} 
                color="#64748B" 
              />
              <View style={styles.separator} />
              <ContentSection 
                Icon={Share2} 
                title="Information Flow" 
                text={currentData.flow} 
                color="#94A3B8" 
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
const MetaItem = ({ label, value }: { label: string, value: string }) => (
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
  particle: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#94A3B8',
  },
  scrollContent: { paddingBottom: 0 },
  
  main: {
    paddingTop: Platform.OS === 'ios' ? 110 : 90,
    paddingHorizontal: 20, // Responsive padding
  },

  header: { alignItems: 'center', marginBottom: 30 },
  mercuryGlyph: { 
    fontSize: isSmallDevice ? 70 : 90, 
    color: '#475569', 
    marginBottom: 5,
    textShadowColor: 'rgba(148, 163, 184, 0.3)',
    textShadowRadius: 15,
  },
  title: { 
    fontSize: isSmallDevice ? 24 : 28, 
    fontWeight: 'bold', 
    color: '#fff', 
    letterSpacing: 1.5, 
    textAlign: 'center' 
  },
  subtitle: { 
    color: 'rgba(148, 163, 184, 0.7)', 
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
    flex: 1, // Balanced columns
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 12, 
    paddingVertical: 12, 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)'
  },
  metaLabel: { color: '#94A3B8', fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 2 },
  metaValue: { color: '#fff', fontSize: 13, fontWeight: '600' },

  mainCard: { 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 20, 
    padding: 20, 
    borderWidth: 1, 
    borderColor: 'rgba(148, 163, 184, 0.2)',
    marginBottom: 20
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardTitle: { color: '#F1F5F9', fontSize: 18, fontWeight: '600', marginLeft: 10 },
  essenceText: { color: '#CBD5E1', fontSize: 15, lineHeight: 24, fontWeight: '300' },

  secondaryCard: { 
    backgroundColor: 'rgba(255,255,255,0.03)', 
    borderRadius: 20, 
    padding: 20, 
  },
  sectionRow: { flexDirection: 'row', alignItems: 'flex-start' },
  iconCircle: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    backgroundColor: 'rgba(148, 163, 184, 0.1)', 
    borderWidth: 1, 
    borderColor: 'rgba(148, 163, 184, 0.2)',
    justifyContent: 'center', 
    alignItems: 'center',
    marginRight: 14
  },
  sectionContent: { flex: 1 },
  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: '600', marginBottom: 4 },
  sectionText: { color: 'rgba(255,255,255,0.65)', fontSize: 14, lineHeight: 20 },
  separator: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginVertical: 20 },
});

// --- DATA SOURCE ---
const mercuryData: Record<string, any> = {
  Aries: {
    description: "The Mental Pioneer", mind: "Impulsive", voice: "Decisive", logic: "Direct",
    essence: "Mercury in Aries possesses a mind that operates with the speed of a lightning strike. You don't just think; you launch ideas into the world with the force of a projectile. Your cognitive blueprint is designed for leadership and quick-fire problem solving, often bypassing the nuance of hesitation to reach a conclusion through sheer mental courage.",
    comm: "Your way of speaking is intrinsically linked to action. You seek clarity and speed in your exchanges, often communicating with a blunt honesty that acts as a catalyst for movement in others. You have a natural gift for 'cutting to the chase,' though your mental impatience means you might finish others' sentences if they are moving too slowly.",
    flow: "You filter knowledge through a lens of utility and urgency. You have little patience for redundant data, preferring information that can be immediately weaponized or applied to a conquest. You learn best through challenge; if an idea doesn't spark a sense of adventure, your mind likely moves on."
  },
  Taurus: {
    description: "The Intellectual Builder", mind: "Deliberate", voice: "Resonant", logic: "Concrete",
    essence: "Mercury in Taurus provides a mind that is grounded in the physical world. You process data through the five senses, requiring ideas to have weight and practical application before you accept them. Once you form a thought, it is as unshakeable as stone, built for longevity rather than speed.",
    comm: "Your voice is measured, steady, and often possesses a soothing, resonant quality. You speak with a natural authority that comes from thorough internal vetting, often pausing to ensure every word is worth its weight in meaning. You are the person others turn to when they need a 'reality check' amidst chaos.",
    flow: "Information is filtered through a lens of stability and value. You are the master of the slow-burn realization, absorbing knowledge like a sponge and retaining it for a lifetime. You excel at taking 'high-concept' ideas and breaking them down into tangible, sustainable steps."
  },
  Gemini: {
    description: "The Cognitive Prism", mind: "Multi-threaded", voice: "Witty", logic: "Agile",
    essence: "Mercury is at home here, creating a mind that is essentially a high-speed processor running multiple programs at once. You are a natural-born translator of the world, capable of seeing every side of an argument and linking disparate ideas with effortless agility. Your brain thrives on variety and novelty.",
    comm: "Your communication is fast-paced, versatile, and often layered with humor. You speak to learn, using conversation as a laboratory to test new concepts. You are a verbal acrobat, capable of mirroring the communication style of anyone you meet, which makes you an incredibly effective messenger.",
    flow: "Information flows through you like a river. You filter news through a lens of objectivity and curiosity, prioritizing variety and mental stimulation over deep, singular focus. Your flow is wide rather than deep, making you a polymath who stays one step ahead of the zeitgeist."
  },
  Cancer: {
    description: "The Intuitive Narrator", mind: "Empathic", voice: "Soft", logic: "Subjective",
    essence: "Mercury in Cancer thinks in pictures, memories, and feelings. Your mind functions less like a calculator and more like a high-definition emotional archive. You possess a 'gut-level' intelligence that senses the unspoken subtext in any environment, often 'knowing' things before they are articulated.",
    comm: "Your speech is careful, nurturing, and deeply evocative. You are a storyteller by nature, using words to weave emotional safety and connect deeply with the listener's history. You have the rare ability to make people feel 'heard' on a soul level.",
    flow: "You filter knowledge through a lens of safety and sentiment. Information is only valuable to you if it feels 'right' and helps protect what you care about. Your memory is legendary because it is attached to emotion; you remember exactly how you felt the moment you learned a fact."
  },
  Leo: {
    description: "The Radiant Speaker", mind: "Creative", voice: "Dramatic", logic: "Fixed",
    essence: "Mercury in Leo possesses a mind colored by warmth and creative vision. You think in grand gestures and dramatic arcs, acting as the mental 'Sun' of your circle. Your cognitive style is 'Fixed,' meaning that once you have decided on a personal truth, you hold onto it with regal confidence.",
    comm: "Your voice is designed for the stage. You don't just share information; you perform it. You seek to leave a lasting impression, using persuasive and colorful language to lead and motivate. You have a natural talent for making mundane data sound like a grand manifesto.",
    flow: "Information is filtered through the lens of identity. You are drawn to knowledge that allows you to express your unique genius and reinforces your sense of authority. You learn best when you can see your own reflection in the material—when you can 'own' the idea."
  },
  Virgo: {
    description: "The Analytical Master", mind: "Surgical", voice: "Precise", logic: "Detailed",
    essence: "Mercury in Virgo is the ultimate editor. Your mind functions like a high-resolution microscope, catching flaws and inconsistencies that others miss. You find satisfaction in organizing chaos into functional systems. To you, thinking is an act of service to improve the world.",
    comm: "Your communication is concise, helpful, and grounded in fact. You speak to clarify and assist, often offering practical advice that is meticulously researched. You value precision over flowery language, believing truth is most beautiful when it is articulated clearly.",
    flow: "You filter information through a lens of utility. You ruthlessly discard 'fluff,' keeping only the data that is accurate and can be used to improve a system. You are the guardian of the details, knowing that if the micro is handled, the macro will follow."
  },
  Libra: {
    description: "The Diplomatic Mind", mind: "Harmonious", voice: "Persuasive", logic: "Relational",
    essence: "Mercury in Libra thinks in terms of balance and symmetry. Your blueprint is designed to find the middle ground, making you an incomparable negotiator. You weigh every option carefully because you can see the validity in every perspective.",
    comm: "Your speech is elegant, tactful, and highly persuasive. You have a gift for saying the right thing to maintain harmony, using your intellect to bridge the gap between opposing viewpoints. You are the master of the 'gentle correction' that changes minds without bruising egos.",
    flow: "Information is filtered through a lens of social justice and beauty. You are drawn to ideas that promote cooperation. You process knowledge best through dialogue; bouncing ideas off others helps you find the 'equilibrium' your mind naturally craves."
  },
  Scorpio: {
    description: "The Investigative Thinker", mind: "Subterranean", voice: "Intense", logic: "Sleuth",
    essence: "Mercury in Scorpio possesses a mind that functions like an X-ray. You aren't interested in the surface; you think in terms of power, secrets, and underlying truth. Your focus is laser-like, and you won't stop until you've reached the 'marrow' of the matter.",
    comm: "Your voice carries immense psychological weight. You speak with a penetrating honesty that can be both healing and intimidating. You have a low tolerance for trivial small talk, preferring to use words as surgical tools to uncover what is happening beneath the masks.",
    flow: "Information is filtered through a lens of suspicion and survival. You treat every piece of data as a potential clue to a larger mystery. You learn best in private; your intellectual process is often a solitary journey into the depths of a subject."
  },
  Sagittarius: {
    description: "The Philosophical Voyager", mind: "Expansive", voice: "Frank", logic: "Global",
    essence: "Mercury in Sagittarius thinks in the 'Big Picture.' Your mind is a perpetual wanderer, seeking higher meaning and universal truth behind every fact. You possess a hunger for knowledge that spans cultures, religions, and philosophies.",
    comm: "Your communication is direct, honest, and inspiring. You speak to broaden horizons and break boundaries. While your bluntness can sometimes skip over details, people are drawn to the infectious enthusiasm and the 'Grand Vision' you provide.",
    flow: "Information is filtered through a lens of freedom and truth. You are drawn to expansive ideas that challenge limitations. You learn best through experience; for you, a book is never a substitute for standing on the ground where history was made."
  },
  Capricorn: {
    description: "The Strategic Architect", mind: "Disciplined", voice: "Authoritative", logic: "Pragmatic",
    essence: "Mercury in Capricorn provides a mind built for the 'Long Game.' Your thinking is structured, realistic, and highly disciplined. You focus on what is achievable and how to build a lasting legacy. You remain calm under pressure, making you a trusted strategist.",
    comm: "Your speech is professional, economical, and carries the authority of experience. You value clarity and respect. You are the master of the silent power-move—you only speak when you have substance to contribute, ensuring that when you talk, everyone listens.",
    flow: "Information is filtered through a lens of hierarchy and utility. You prioritize data that helps you climb the mountain. You have an incredible ability to 'silo' information, keeping your focus on the task at hand and ignoring anything that doesn't serve the goal."
  },
  Aquarius: {
    description: "The Electric Innovator", mind: "Detached", voice: "Radical", logic: "Futuristic",
    essence: "Mercury in Aquarius thinks outside the box—or ignores it entirely. Your mind operates on a high-frequency, coming up with flashes of insight decades ahead of their time. You possess a 'Mental Detachment' that allows you to look at problems objectively.",
    comm: "Your communication is unique and often highly intellectualized. You speak for the collective, advocating for progress. You value objectivity and the power of the original idea, often preferring to communicate with a global audience rather than engaging in personal drama.",
    flow: "Information is filtered through a lens of social evolution. You learn through 'Zaps' of intuition—sudden breakthroughs where puzzle pieces snap together. You prioritize data that has the potential to liberate the human mind."
  },
  Pisces: {
    description: "The Mystical Dreamer", mind: "Boundless", voice: "Poetic", logic: "Intuitive",
    essence: "Mercury in Pisces thinks in music, symbols, and dreams. Your mind is a porous filter for the collective unconscious, absorbing information through osmosis. You find logic in the illogical and patterns in the chaos, seeing connections a linear mind would overlook.",
    comm: "Your speech is often poetic, vague, or deeply imaginative. You communicate through feeling and metaphor, conveying more through tone and presence than literal meaning. You can explain the 'unexplainable' through a single, perfect image.",
    flow: "Information is filtered through a lens of compassion and transcendence. You are drawn to the mystical and artistic, prioritizing 'spiritual truth' over rigid facts. You learn best in a quiet, imaginative environment where your mind can 'drift' into the subject."
  }
};

export default MercuryScreen;