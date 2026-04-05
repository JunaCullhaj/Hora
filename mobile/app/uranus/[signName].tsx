import React, { useEffect, useRef, useMemo } from 'react';
import { 
  View, 
  Text, 
  Animated, 
  StyleSheet, 
  Dimensions, 
  Platform 
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Lightbulb, Share, Radio } from 'lucide-react-native';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isSmallDevice = SCREEN_WIDTH < 380;

const UranusScreen = () => {
  const { signName } = useLocalSearchParams<{ signName: string }>();
  const scrollY = useRef(new Animated.Value(0)).current;

  const normalizeSign = (name: string | string[] | undefined) => {
    if (!name || Array.isArray(name)) return 'Aquarius';
    const formatted = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    return uranusData[formatted] ? formatted : 'Aquarius';
  };

  const uranusSign = normalizeSign(signName);
  const data = uranusData[uranusSign];

  // --- ELECTRIC STARS (Cyan) ---
  const stars = useMemo(() => [...Array(25)].map((_, i) => ({
    id: i,
    x: Math.random() * SCREEN_WIDTH,
    y: Math.random() * SCREEN_HEIGHT,
    size: Math.random() * 2 + 1,
    opacity: new Animated.Value(Math.random() * 0.7 + 0.3),
  })), []);

  useEffect(() => {
    stars.forEach(star => {
      const animate = () => {
        Animated.sequence([
          Animated.timing(star.opacity, { toValue: 1, duration: 1500 + Math.random() * 1500, useNativeDriver: true }),
          Animated.timing(star.opacity, { toValue: 0.2, duration: 1500 + Math.random() * 1500, useNativeDriver: true }),
        ]).start(() => animate());
      };
      animate();
    });
  }, []);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      {/* Background Layer */}
      {stars.map(star => (
        <Animated.View 
          key={star.id} 
          style={[styles.star, { 
            left: star.x, 
            top: star.y, 
            width: star.size, 
            height: star.size, 
            opacity: star.opacity 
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
              <Text style={styles.planetSymbol}>♅</Text>
              <Text style={styles.title}>URANUS IN {uranusSign.toUpperCase()}</Text>
              <Text style={styles.subtitle}>{data.description}</Text>
              
              <View style={styles.metaGrid}>
                <MetaItem label="CHANGE" value={data.change} />
                <MetaItem label="IDEA" value={data.idea} />
                <MetaItem label="SPIRIT" value={data.spirit} />
              </View>
            </View>

            {/* Essence Card */}
            <View style={styles.mainCard}>
              <View style={styles.cardHeader}>
                <Lightbulb size={22} color="#22d3ee" />
                <Text style={styles.cardTitle}>The Electric Soul</Text>
              </View>
              <Text style={styles.essenceText}>{data.essence}</Text>
            </View>

            {/* Content Box */}
            <View style={styles.secondaryCard}>
              <ContentSection 
                Icon={Radio} 
                title="Individualism" 
                text={data.individualism} 
                color="#22d3ee" 
              />
              <View style={styles.separator} />
              <ContentSection 
                Icon={Share} 
                title="Social Change" 
                text={data.social} 
                color="#60a5fa" 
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
  star: { position: 'absolute', backgroundColor: '#22d3ee', borderRadius: 5 },
  scrollContent: { paddingBottom: 0 },
  
  main: {
    paddingTop: Platform.OS === 'ios' ? 110 : 90,
    paddingHorizontal: 20, // Responsive padding
  },

  header: { alignItems: 'center', marginBottom: 30 },
  planetSymbol: { 
    fontSize: isSmallDevice ? 70 : 90, 
    color: '#0891b2', 
    marginBottom: 5,
    textShadowColor: 'rgba(34, 211, 238, 0.5)',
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
    color: 'rgba(34, 211, 238, 0.7)', 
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
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 12, 
    paddingVertical: 12, 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)'
  },
  metaLabel: { color: '#22d3ee', fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 2 },
  metaValue: { color: '#fff', fontSize: 13, fontWeight: '600' },

  mainCard: { 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 20, 
    padding: 20, 
    borderWidth: 1, 
    borderColor: 'rgba(34, 211, 238, 0.25)',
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
    backgroundColor: 'rgba(34, 211, 238, 0.1)', 
    borderWidth: 1, 
    borderColor: 'rgba(34, 211, 238, 0.2)',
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
const uranusData: Record<string, any> = {
  Aries: {
    description: "The Revolutionary Catalyst", change: "Explosive", idea: "Impulsive", spirit: "Warrior",
    essence: "Uranus in Aries marks a generation of fierce, uncompromising independence. You are the architect of the sudden breakthrough, driven by a primal, electric need to smash through both personal and systemic barriers. You don’t just invite change; you ignite it.",
    individualism: "You express freedom through radical self-assertion and the courage to be the 'first.' You refuse to wait for consensus, carving out entirely new archetypes of identity through sheer force of will. Your liberation is found in the heat of the moment.",
    social: "You catalyze progress by inciting direct, often jarring action and challenging authority. Your presence acts as a high-frequency spark that ignites the fire of rebellion in others, pushing the collective toward individual courage."
  },
  Taurus: {
    description: "The Earth Shaker", change: "Structural", idea: "Concrete", spirit: "Persistent",
    essence: "Uranus in Taurus revolutionizes the tangible world. This generation awakens through a total overhaul of financial systems, environmental values, and ancient concepts of security. You are here to decouple the spirit from fossilized greed.",
    individualism: "You find freedom by radically detaching from traditional concepts of ownership. You express uniqueness through unconventional ways of sustaining the body and planet, often leading in decentralized finance and self-sufficiency.",
    social: "You break down structures of environmental exploitation. You lead the collective toward a future that is technologically integrated yet biologically respectful, proving that radical revolution can return us to nature."
  },
  Gemini: {
    description: "The Cognitive Disruptor", change: "Fluid", idea: "Brilliant", spirit: "Versatile",
    essence: "Uranus in Gemini electrifies the collective mind. You redefine learning and language through sudden, erratic flashes of insight. You don't just process information; you reorganize it into neural pathways that bypass linear logic.",
    individualism: "You express freedom through a kaleidoscopic intellect that refuses to be anchored to a single ideology. You find liberation in the constant flux of information, viewing your mind as a high-speed processor of contradictory truths.",
    social: "You catalyze progress by disrupting the gatekeepers of media and education. You break down silos of information, ensuring radical ideas circulate with lightning speed to weave a decentralized web of total transparency."
  },
  Cancer: {
    description: "The Domestic Rebel", change: "Emotional", idea: "Nurturing", spirit: "Protective",
    essence: "Uranus in Cancer shakes the foundations of ancestry and heritage. You are here to liberate the collective from suffocating traditionalism. Your generation redefines 'home' from a physical location to a shared emotional frequency.",
    individualism: "You find freedom by creating 'chosen' families that transcend bloodlines. Your independence is rooted in your refusal to let ancestral trauma or domestic expectations define your safety. You are a pioneer of emotional autonomy.",
    social: "You catalyze progress by revolutionizing the way we care for one another. You break down walls of the nuclear family to build inclusive, technologically supported communities where nurturing is applied to the global village."
  },
  Leo: {
    description: "The Creative Iconoclast", change: "Dramatic", idea: "Radiant", spirit: "Noble",
    essence: "Uranus in Leo electrifies the heart and ego. This is a generation of radical self-expression, breaking rules of art and leadership with theatrical intensity. You prove that joy is the most rebellious act of all.",
    individualism: "You express freedom through the unapologetic display of your unique genius. You are a pioneer of the self, refusing to let conformist demands dampen your inner sun. Your liberation is found in the spotlight of authenticity.",
    social: "You catalyze progress by dismantling the archaic 'cult of personality' and replacing it with the empowerment of the many. You show that leadership is about the noble radiation of truth, inspiring everyone to be their own monarch."
  },
  Virgo: {
    description: "The Technical Innovator", change: "Systemic", idea: "Analytical", spirit: "Efficient",
    essence: "Uranus in Virgo revolutionizes work and health through high technology. You automate the mundane to liberate human potential for higher analytical pursuits. You find the 'ghost in the machine' and optimize it for all.",
    individualism: "You find freedom through technical mastery and absolute holistic autonomy. You express uniqueness through radical approaches to bio-hacking and wellness. To you, a liberated life is one that is perfectly tuned.",
    social: "You catalyze progress by breaking down inefficient bureaucracies and toxic work cultures. You lead toward a future where technology serves the biological body with surgical precision, making service an act of genius."
  },
  Libra: {
    description: "The Relational Architect", change: "Harmonious", idea: "Fair", spirit: "Diplomatic",
    essence: "Uranus in Libra shakes up the dynamics of 'the other.' This generation redefines marriage and social justice through radical equality. You prioritize individual freedom within the context of a balanced, electric union.",
    individualism: "You express freedom through unconventional partnerships and fluid social identities. You refuse to follow dusty scripts of relating, finding liberation in the balance between intense connection and absolute independence.",
    social: "You catalyze progress by dismantling unjust laws and rigid hierarchies. You break down inequality to reveal a higher version of justice—one that seeks dynamic, evolving harmony based on total transparency."
  },
  Scorpio: {
    description: "The Alchemical Phoenix", change: "Subterranean", idea: "Profound", spirit: "Intense",
    essence: "Uranus is exalted in Scorpio, producing profound, tectonic transformation. You awaken the world through clinical destruction of secrets and taboos, using lightning to illuminate the darkest corners of the psyche.",
    individualism: "You find freedom in the depths. Your independence is forged in the fires of psychological rebirth, detaching from the fear of loss to find unshakable power within. Your liberation is found in surviving the impossible.",
    social: "You catalyze progress by exposing the rotten, hidden cores of society. You break down structures of secret control, leading the collective through necessary crises to ensure what rises from the ashes is indestructible."
  },
  Sagittarius: {
    description: "The Philosophical Voyager", change: "Expansive", idea: "Visionary", spirit: "Global",
    essence: "Uranus in Sagittarius electrifies faith and boundaries. You shatter dogmas and redefine the limits of human expansion. You seek the 'upgrade' to truth, viewing philosophy as code that must be constantly rewritten.",
    individualism: "You express freedom through intellectual nomadism. You refuse to be bound by a single country or creed, finding liberation in the borderless exchange of radical ideas and the landscape of the unknown.",
    social: "You catalyze progress by dismantling xenophobia. You lead the collective toward a technologically integrated understanding of universal law, proving that the further we travel, the closer we get to cosmic truth."
  },
  Capricorn: {
    description: "The Structural Genius", change: "Tectonic", idea: "Strategic", spirit: "Ambitious",
    essence: "Uranus in Capricorn revolutionizes the bones of civilization. You bring innovation to fossilized institutions of government and corporate power. You are the 'hacker' of the establishment, building structures that are futuristic in function.",
    individualism: "You find freedom through the creation of new authorities. You express uniqueness by climbing the mountain of success in ways that bypass the old guard, proving true power comes from innovation rather than inheritance.",
    social: "You catalyze progress by forcing the collapse of structures too rigid to breathe. You build the digital foundations of the future on the ruins of the obsolete past, ensuring efficiency, transparency, and longevity."
  },
  Aquarius: {
    description: "The Cosmic Humanitarian", change: "Sudden", idea: "Radical", spirit: "Rebellious",
    essence: "Uranus is home here, operating at peak frequency. You are the primary architect of the future, driven by a genius that prioritizes total liberation. You see the world as a circuit that must be rewired for freedom.",
    individualism: "You express freedom through being a true 'citizen of the universe.' You are the ultimate pioneer of the unconventional, finding tribe among misfits and scientists. Your liberation is found in being an original anomaly.",
    social: "You catalyze progress by creating decentralized, horizontal networks of power. You break down walls of tribalism, ensuring the light of truth and power of technology are shared equally without middlemen."
  },
  Pisces: {
    description: "The Mystic Visionary", change: "Ethereal", idea: "Dreamy", spirit: "Compassionate",
    essence: "Uranus in Pisces electrifies the collective subconscious. You awaken through the dissolution of boundaries and the rise of digital mysticism, bridging the gap between the ghost in the machine and the soul in the body.",
    individualism: "You find freedom in the infinite. Your independence is expressed through refusal to be anchored to the material world, finding liberation in the electric flow of dreams, art, and universal consciousness.",
    social: "You catalyze progress by breaking down walls of separation between 'us' and 'them.' You lead toward a future where empathy is enhanced by technology, healing psychic wounds through high-vibe compassion."
  }
};

export default UranusScreen;