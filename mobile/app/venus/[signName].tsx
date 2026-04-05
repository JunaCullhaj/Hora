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
import { Heart, Flower2, Coins } from 'lucide-react-native';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isSmallDevice = SCREEN_WIDTH < 380;

const VenusScreen = () => {
  const { signName } = useLocalSearchParams<{ signName: string }>();
  const scrollY = useRef(new Animated.Value(0)).current;

  const normalizeSign = (name: string | string[] | undefined) => {
    if (!name || Array.isArray(name)) return 'Libra';
    const formatted = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    return venusSignData[formatted] ? formatted : 'Libra';
  };

  const venusSign = normalizeSign(signName);
  const data = venusSignData[venusSign];

  // --- ROSE GOLD DUST ANIMATION ---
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
            duration: 12000 + Math.random() * 5000,
            useNativeDriver: true,
          }),
          Animated.timing(p.y, {
            toValue: Math.random() * SCREEN_HEIGHT,
            duration: 12000 + Math.random() * 5000,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(p.opacity, { toValue: 0.5, duration: 3000, useNativeDriver: true }),
            Animated.timing(p.opacity, { toValue: 0.1, duration: 3000, useNativeDriver: true }),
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

      {/* Background Particles (Venus Rose-Gold) */}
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
              <Text style={styles.symbol}>♀</Text>
              <Text style={styles.title}>VENUS IN {venusSign.toUpperCase()}</Text>
              <Text style={styles.subtitle}>The Muse: {data.description}</Text>
              
              <View style={styles.metaGrid}>
                <MetaBox label="AFFECTION" value={data.affection} />
                <MetaBox label="VALUES" value={data.values} />
                <MetaBox label="MAGNETISM" value={data.magnetism} />
              </View>
            </View>

            {/* Essence Card */}
            <View style={styles.mainCard}>
              <View style={styles.cardHeader}>
                <Heart size={22} color="#fb923c" />
                <Text style={styles.cardTitle}>The Language of Desire</Text>
              </View>
              <Text style={styles.essenceText}>{data.essence}</Text>
            </View>

            {/* Secondary Content Card */}
            <View style={styles.secondaryCard}>
              <DetailSection 
                Icon={Heart} 
                title="Romance & Connection" 
                text={data.love} 
                color="#fb923c"
              />
              <View style={styles.separator} />
              <DetailSection 
                Icon={Flower2} 
                title="Aesthetic & Style" 
                text={data.aesthetic} 
                color="#f97316"
              />
              <View style={styles.separator} />
              <DetailSection 
                Icon={Coins} 
                title="Wealth & Worth" 
                text={data.wealth} 
                color="#fbbf24"
              />
            </View>

            <View style={{ height: 60 }} />
          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

const MetaBox = ({ label, value }: { label: string, value: string }) => (
  <View style={styles.metaBox}>
    <Text style={styles.metaLabel}>{label}</Text>
    <Text style={styles.metaValue}>{value}</Text>
  </View>
);

const DetailSection = ({ Icon, title, text, color }: any) => (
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  particle: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#fb923c',
  },
  scrollContent: { paddingBottom: 0 },
  
  main: {
    paddingTop: Platform.OS === 'ios' ? 110 : 90,
    paddingHorizontal: 20, // Responsive gutter
  },

  header: { alignItems: 'center', marginBottom: 30 },
  symbol: { 
    fontSize: isSmallDevice ? 75 : 95, 
    color: '#ffa94d', 
    textAlign: 'center', 
    textShadowColor: 'rgba(253, 126, 20, 0.4)',
    textShadowRadius: 20,
    marginBottom: 5
  },
  title: { 
    fontSize: isSmallDevice ? 24 : 28, 
    fontWeight: 'bold', 
    color: '#fff', 
    letterSpacing: 1.5, 
    textAlign: 'center' 
  },
  subtitle: { 
    color: 'rgba(251, 146, 60, 0.7)', 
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
  metaLabel: { color: '#fb923c', fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 2 },
  metaValue: { color: '#fff', fontSize: 13, fontWeight: '600' },

  mainCard: { 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 20, 
    padding: 20, 
    borderWidth: 1, 
    borderColor: 'rgba(251, 146, 60, 0.25)',
    marginBottom: 20
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardTitle: { color: '#ffd8a8', fontSize: 18, fontWeight: '600', marginLeft: 10 },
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
    backgroundColor: 'rgba(251, 146, 60, 0.1)', 
    borderWidth: 1, 
    borderColor: 'rgba(251, 146, 60, 0.2)',
    justifyContent: 'center', 
    alignItems: 'center',
    marginRight: 14
  },
  sectionContent: { flex: 1 },
  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: '600', marginBottom: 4 },
  sectionText: { color: 'rgba(255,255,255,0.65)', fontSize: 14, lineHeight: 22 },
  separator: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginVertical: 20 },
});

// --- DATA SOURCE ---
const venusSignData: Record<string, any> = {
  Aries: {
    description: "The Impulsive Lover", affection: "Direct", values: "Novelty", magnetism: "Fiery",
    essence: "Venus in Aries loves with a fierce, independent spark. You are the hunter of affection, preferring the thrill of the chase and honest, high-energy connections. You don't just 'fall' in love; you pursue it with the heat of a cosmic ignition, seeking a partner who is both a companion and a worthy competitor.",
    love: "In partnership, you lean into radical directness. You have no patience for mind games or subtle hints; for you, love is a battlefield of passion and absolute transparency. You need a partner who possesses their own gravity—someone who can stand firm against the gale-force winds of your affection without losing their own identity.",
    aesthetic: "Your style is bold, athletic, and often pioneering. You gravitate toward clean lines, striking silhouettes, and colors that signal your readiness for action. You prefer an 'armor' of fashion—pieces that are functional yet undeniably powerful, reflecting your identity as the zodiac’s trailblazer.",
    wealth: "You find value in courage and the 'first strike.' Prosperity comes to you when you take decisive initiative and bet on your own instincts. You view money as a fuel for adventure rather than a static hoard, often finding success in high-stakes environments where speed and bravery are rewarded."
  },
  Taurus: {
    description: "The Sensualist", affection: "Physical", values: "Quality", magnetism: "Steadfast",
    essence: "Venus is home in Taurus, its most grounded domicile. You seek sensory delight, physical touch, and a love that feels like a solid foundation. You perceive beauty through the five senses—the scent of a garden, the texture of silk, the weight of fine jewelry—and you seek a love that is as enduring as the earth itself.",
    love: "You value loyalty above all else. Your relational style is slow, steady, and deeply rooted in the physical realm. You show love through consistent presence, gourmet meals, and the creation of a shared sanctuary. For you, intimacy is built brick-by-brick through years of unwavering devotion and sensory pleasure.",
    aesthetic: "You have a refined, tactile taste for luxury. You prefer organic materials, high-quality fabrics like cashmere and linen, and deep earth tones. Your environment is a curated masterpiece of comfort, where every object is chosen for its longevity and its ability to soothe the spirit.",
    wealth: "You attract abundance by cultivating quality. You are the master of the long game, valuing assets that stand the test of time. Wealth flows to you through patience and the appreciation of tangible value, making you an expert at turning resources into a legacy of lasting security."
  },
  Gemini: {
    description: "The Sapio-Romantic", affection: "Mental", values: "Variety", magnetism: "Playful",
    essence: "Venus in Gemini finds beauty in the architecture of the mind. Love is a conversation, a game of wit, and a constant exchange of kaleidoscopic ideas. You are attracted to the brilliance of a quick tongue and a curious spirit, viewing romance as an intellectual adventure that must never become stagnant.",
    love: "You need constant mental stimulation to stay engaged. You value a partner who is your best friend, your debate rival, and your local explorer all in one. Love is found in the 'in-between' spaces—the late-night texts, the shared jokes, and the ability to talk about everything from quantum physics to pop culture.",
    aesthetic: "Your style is eclectic, light, and ever-shifting. You love accessories that tell a story and pieces that allow you to shift your persona on a whim. Your wardrobe is as versatile as your personality, often featuring patterns, prints, and layers that reflect your multifaceted nature.",
    wealth: "Your wealth lies in information and social networking. You attract prosperity through your ability to communicate and bridge gaps between people. You are a 'multi-hyphenate' by nature, often finding that your most significant financial gains come from your social intelligence and your talent for juggling diverse interests."
  },
  Cancer: {
    description: "The Nurturing Heart", affection: "Soulful", values: "Safety", magnetism: "Gentle",
    essence: "Venus in Cancer seeks emotional depth and a sense of 'home' within the hearts of others. You love with a protective, moon-led sensitivity that creates a profound safety net. You are the emotional alchemist of the zodiac, capable of turning a cold house into a warm sanctuary through the sheer power of your care.",
    love: "You are deeply intuitive in love, often knowing what your partner needs before they do. You value emotional security and create a sacred container for those you hold dear. You show love through care-taking, emotional loyalty, and the preservation of shared memories that form the heritage of your relationship.",
    aesthetic: "You prefer a cozy, nostalgic, and romantic style. Soft fabrics, vintage heirlooms, and environments that feel like a warm embrace are where you feel most beautiful. You are drawn to silver, pearlescent tones, and decor that holds deep sentimental value.",
    wealth: "You value family, history, and the security of the domestic sphere. Abundance flows to you when you listen to your gut instincts and protect your inner peace. You treat your finances with a protective instinct, ensuring that your 'nest egg' is always secure enough to provide for your loved ones."
  },
  Leo: {
    description: "The Radiant Muse", affection: "Grand", values: "Honor", magnetism: "Golden",
    essence: "Venus in Leo loves out loud. You seek a grand, cinematic romance and find beauty in self-expression, creative fire, and the warmth of the spotlight. You do not just love; you adore, viewing your partner as a fellow royal in a life that is meant to be a masterpiece.",
    love: "You are generous, fiercely loyal, and protective. You value a partner who celebrates your light and joins you in life's grandest celebrations. You express love through theatrical gestures, golden-hearted devotion, and a requirement that respect and admiration be the foundation of any union.",
    aesthetic: "Your style is dramatic, regal, and unapologetically bold. You love gold, vibrant patterns, and anything that allows your natural charisma to take center stage. You dress to be seen, viewing fashion as a form of performance art that announces your presence to the world.",
    wealth: "You value luxury and the fruits of your creative labor. Prosperity comes to you when you lead with your heart and own your star power. You are not afraid to spend on high-profile experiences, understanding that a life well-lived is its own form of currency."
  },
  Virgo: {
    description: "The Devoted Refiner", affection: "Practical", values: "Purity", magnetism: "Understated",
    essence: "Venus in Virgo finds beauty in the divinity of the details. To you, love is a verb—it is shown through acts of quiet service, the refinement of the self, and the humble desire to help a partner grow. You seek a love that is pure, functional, and grounded in the reality of daily life.",
    love: "You seek a love that is an oasis of order in a chaotic world. You value a partner who appreciates the small gestures—the made coffee, the organized desk, the thoughtful advice. You show love by making your partner's life run more smoothly, believing that true devotion is found in the small, consistent acts of care.",
    aesthetic: "Your style is clean, organized, and perfectly tailored. You prefer a 'less is more' approach, investing in high-quality basics and timeless pieces that signal intelligence and hygiene. Your environment is a reflection of your mind: minimalist, functional, and impeccably curated.",
    wealth: "You value health, efficiency, and the mastery of your craft. You attract abundance through your attention to detail and your ability to be of service. You are the ultimate strategist with your resources, finding wealth in the optimization of every dollar and every hour.",
  },
  Libra: {
    description: "The Harmonizer", affection: "Graceful", values: "Justice", magnetism: "Elegant",
    essence: "Venus is the ruler of Libra, and here it seeks the architecture of peace. You are the diplomat of the zodiac, seeking aesthetic perfection and an equal partnership that feel like a true mirror. You find beauty in symmetry, fairness, and the sophisticated dance of social grace.",
    love: "You are the ultimate romantic strategist. You value grace, fairness, and a shared vision of a balanced life. You show love through compromise, active listening, and the constant effort to keep the 'scales' of your relationship in perfect equilibrium. To you, a relationship is a work of art that requires two equal artists.",
    aesthetic: "You have an innate, impeccable sense of balance. Your look is always harmonious, favoring soft palettes, symmetrical designs, and a look that is polished yet effortless. Your home is a gallery of light and flow, where every guest feels instantly at ease.",
    wealth: "You value art, social justice, and the power of connection. Abundance is found through partnerships and the creation of beautiful, high-vibe environments. You attract wealth by being a mediator and an influencer, understanding that social capital is often as valuable as liquid gold."
  },
  Scorpio: {
    description: "The Alchemist", affection: "Intense", values: "Truth", magnetism: "Dark",
    essence: "Venus in Scorpio seeks a love that transforms the soul. You are not interested in the surface or the superficial; you crave soul-merging intensity and absolute psychological honesty. You find beauty in the shadows, the secrets, and the profound power of total vulnerability.",
    love: "Your love is all-or-nothing, a 'til death' level of commitment. You value loyalty, privacy, and an intimacy that touches the deepest parts of the psyche. You show love through unwavering protection and the courage to walk with your partner through their darkest nights, seeking a bond that is truly unbreakable.",
    aesthetic: "Your style is mysterious, powerful, and magnetic. You favor deep reds, blacks, and leather—pieces that feel like psychological armor. Your presence is often felt before it is seen, and your aesthetic reflects a soul that is unafraid of its own power and depth.",
    wealth: "You value power, control, and the uncovering of hidden truths. Abundance comes to you through investigative work, strategic investments, and understanding the 'shadow side' of the market. You are the master of transformation, able to turn lead into gold through sheer force of will."
  },
  Sagittarius: {
    description: "The Adventurer", affection: "Expansive", values: "Truth", magnetism: "Free",
    essence: "Venus in Sagittarius finds beauty in the widening of the horizon. Love is a grand adventure, a quest for higher truth, and a way to expand your understanding of the universe. You are attracted to the exotic, the philosophical, and the partner who can be both your lover and your fellow wanderer.",
    love: "You need space to breathe, grow, and explore. You value a partner who is a fellow traveler—someone who won't try to cage your spirit but will instead run alongside you toward the next frontier. Love, for you, is a shared journey of discovery that must always remain optimistic and free.",
    aesthetic: "Your style is global, comfortable, and nomadic. You love patterns from other cultures, functional pieces that allow for movement, and a look that says you are ready to hop on a plane at a moment's notice. You find beauty in the authentic and the unpolished.",
    wealth: "You value experience over possessions. Prosperity flows to you through teaching, travel, and taking big, visionary risks. You have a 'Jupiter-led' faith that the universe will always provide, and this optimism often attracts the very abundance you need to keep exploring."
  },
  Capricorn: {
    description: "The Architect", affection: "Serious", values: "Legacy", magnetism: "Authoritative",
    essence: "Venus in Capricorn takes love seriously, viewing it as a sacred structure to be built over time. You seek a partner with ambition and value the beauty of a legacy forged through effort, integrity, and discipline. You find beauty in the mountain peak—the result of years of steady climbing.",
    love: "You are reserved, but your commitment is absolute. You value a relationship that acts as a 'power-couple' dynamic, built on mutual respect and long-term strategic goals. You show love through material security, reliable support, and the patient building of a life that commands respect from the world.",
    aesthetic: "Your style is professional, classic, and timelessly elegant. You prefer investment pieces—tailored blazers, structured bags, and heritage brands—that signal status and reliability. Your environment is a reflection of your achievement: understated, high-end, and perfectly composed.",
    wealth: "You value integrity and long-term results. Abundance is built through iron-clad discipline and strategic planning. You view wealth as a tool for security and authority, and you have the patience to build a fortune that will last for generations."
  },
  Aquarius: {
    description: "The Visionary", affection: "Unique", values: "Freedom", magnetism: "Electric",
    essence: "Venus in Aquarius loves in a way that is brilliantly unique and intellectually detached. You find beauty in the unconventional, the avant-garde, and the collective good. You seek a 'meeting of the minds' first, valuing a love that feels like a radical friendship and a shared vision for the future.",
    love: "You value freedom and individuality above all. You need a partner who respects your quirks and won't try to force you into a traditional mold. Love is a partnership of two independent souls working together to innovate and improve the world around them.",
    aesthetic: "Your style is avant-garde, experimental, and often futuristic. You love being the first to wear something unconventional, often mixing high-fashion with tech-wear or vintage finds. You dress to express your rebellion against the status quo.",
    wealth: "You value progress, technology, and humanitarian goals. You attract abundance by being ahead of the curve and helping the community. You find value in the 'new economy' and are often the first to identify the worth of a radical, world-changing idea."
  },
  Pisces: {
    description: "The Dreamer", affection: "Infinite", values: "Spirit", magnetism: "Ethereal",
    essence: "Venus is exalted in Pisces, reaching its highest spiritual expression. Your love is unconditional, poetic, and transcendental. You see the divine beauty in everyone and everything, seeking a soul-connection that goes far beyond the physical boundaries of this world.",
    love: "You are the romantic mystic. You value a love that feels like a fated, spiritual union. You show love through infinite compassion, artistic devotion, and the ability to see your partner's soul rather than just their human flaws. To you, love is a form of prayer.",
    aesthetic: "Your style is flowing, soft, and slightly otherworldly. You love iridescent fabrics, shimmering details, and anything that feels like a walking dream. Your presence is ethereal, often favoring sea-foam greens, lavenders, and fabrics that move like water.",
    wealth: "You value art, music, and the healing of the world. Abundance flows to you through your intuition and your ability to manifest the impossible. You attract wealth when you follow your creative spirit and trust in the invisible currents of the universe."
  }
};

export default VenusScreen;