import React, { useEffect, useRef, useState } from 'react';
import { 
  View, 
  Text, 
  Animated, 
  StyleSheet, 
  Dimensions, 
  ActivityIndicator,
  TouchableOpacity
} from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { Eye, UserCheck, Sparkles, ArrowLeft } from 'lucide-react-native';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';
import { useAuth } from '@/src/contexts/AuthContext';
import { astroAPI } from '@/src/services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

const AscendantScreen = () => {
  const { signName } = useLocalSearchParams<{ signName: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const scrollY = useRef(new Animated.Value(0)).current;
  
  const [loading, setLoading] = useState(true);
  const [ascendantSign, setAscendantSign] = useState('Scorpio');

  const normalizeSign = (name: string | string[] | undefined) => {
    if (!name || Array.isArray(name)) return 'Scorpio';
    const formatted = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    return (ascendantData as any)[formatted] ? formatted : 'Scorpio';
  };

  useEffect(() => {
    const fetchAscendant = async () => {
      if (signName) {
        setAscendantSign(normalizeSign(signName));
        setLoading(false);
        return;
      }
      
      if (user?.birth?.date) {
        try {
          setLoading(true);
          const response = await astroAPI.getNatal({
             date: user.birth.date,
             month: user.birth.month,
             year: user.birth.year,
             hour: user.birth.hour || 0,
             minute: user.birth.minute || 0,
             latitude: user.birth.latitude || 0,
             longitude: user.birth.longitude || 0,
             timezone: user.birth.timezone || 0
          });
          const fetchedSign = response.data?.data?.ascendant;
          if (fetchedSign) setAscendantSign(normalizeSign(fetchedSign));
        } catch (err) {
          console.error('Failed to fetch:', err);
        } finally {
          setLoading(false);
        }
      } else {
        setAscendantSign('Scorpio');
        setLoading(false);
      }
    };
    fetchAscendant();
  }, [user, signName]);

  const currentData = (ascendantData as any)[ascendantSign] || ascendantData.Scorpio;

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#22d3ee" />
        <Text style={styles.loadingText}>CALCULATING HORIZON...</Text>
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
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <PageWrapper>
          <View style={styles.main}>
            {/* Back Navigation */}
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={isMobile ? 18 : 20} color="#22d3ee" />
              <Text style={styles.backText}>BACK</Text>
            </TouchableOpacity>

            {/* Header Section */}
            <View style={styles.header}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>THE RISING SIGN</Text>
              </View>
              <Text style={styles.title}>{ascendantSign.toUpperCase()} ASC</Text>
              <Text style={styles.description}>
                The Ascendant is the cosmic filter of your personality. It represents the immediate impression you make and the lens through which you view reality.
              </Text>
            </View>

            {/* First Impression Card */}
            <GlassCard icon={<Eye color="#22d3ee" size={isMobile ? 20 : 24} />} title="FIRST IMPRESSION">
              <Text style={styles.cardBodyText}>{currentData.impression}</Text>
              <View style={styles.traitContainer}>
                {currentData.traits.map((trait: string) => (
                  <View key={trait} style={styles.traitBadge}>
                    <Text style={styles.traitText}>{trait.toUpperCase()}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>

            {/* Social Mask Card */}
            <GlassCard icon={<UserCheck color="#22d3ee" size={isMobile ? 20 : 24} />} title="SOCIAL INTERACTION">
              <Text style={styles.cardBodyText}>{currentData.social}</Text>
              <View style={styles.lessonBox}>
                <Text style={styles.lessonLabel}>EVOLUTIONARY LESSON:</Text>
                <Text style={styles.lessonText}>{currentData.lesson}</Text>
              </View>
            </GlassCard>

            {/* Style Card */}
            <GlassCard icon={<Sparkles color="#22d3ee" size={isMobile ? 20 : 24} />} title="AESTHETIC & PRESENCE">
              <Text style={styles.styleText}>{currentData.style}</Text>
            </GlassCard>
          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

const GlassCard = ({ icon, title, children }: any) => (
  <View style={styles.glassCard}>
    <View style={styles.cardHeader}>
      <View style={styles.iconContainer}>{icon}</View>
      <Text style={styles.cardLabel}>{title}</Text>
    </View>
    {children}
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  centered: { flex: 1, backgroundColor: '#050505', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#22d3ee', marginTop: 15, fontSize: 10, letterSpacing: 2, fontWeight: '900' },
  
  scrollContainer: { paddingBottom: 0 },
  
  main: { 
    paddingTop: isMobile ? 100 : 120, 
    paddingHorizontal: isMobile ? 20 : '5%', 
  },

  backButton: { flexDirection: 'row', alignItems: 'center', marginBottom: 30, gap: 8 },
  backText: { color: '#22d3ee', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },

  header: { marginBottom: isMobile ? 40 : 60, alignItems: 'center' },
  badge: { 
    alignSelf: 'center', 
    backgroundColor: 'rgba(34, 211, 238, 0.05)', 
    borderWidth: 1, 
    borderColor: 'rgba(34, 211, 238, 0.3)', 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderRadius: 30,
    marginBottom: 20 
  },
  badgeText: { color: '#22d3ee', fontSize: 9, fontWeight: '900', letterSpacing: 2 },
  title: { 
    fontSize: isMobile ? 42 : 64, 
    fontWeight: '900', 
    color: '#fff', 
    letterSpacing: isMobile ? -1 : -3, 
    textAlign: 'center' 
  },
  description: { 
    color: '#94A3B8', 
    fontSize: isMobile ? 16 : 18, 
    lineHeight: isMobile ? 24 : 28, 
    marginTop: 15, 
    fontWeight: '300', 
    textAlign: 'center',
    maxWidth: '95%'
  },

  glassCard: { 
    backgroundColor: 'rgba(255,255,255,0.02)', 
    borderRadius: isMobile ? 30 : 40, 
    padding: isMobile ? 25 : 35, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: 20
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  iconContainer: { 
    padding: isMobile ? 10 : 12, 
    backgroundColor: 'rgba(34, 211, 238, 0.08)', 
    borderRadius: 12, 
    marginRight: 12 
  },
  cardLabel: { color: '#22d3ee', fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
  cardBodyText: { color: '#E2E8F0', fontSize: isMobile ? 15 : 17, lineHeight: 26, fontWeight: '400' },

  traitContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 20 },
  traitBadge: { 
    backgroundColor: 'rgba(255,255,255,0.04)', 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.1)', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 20 
  },
  traitText: { color: '#fff', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },

  lessonBox: { 
    marginTop: 20, 
    paddingTop: 20, 
    borderTopWidth: 1, 
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  lessonLabel: { color: '#22d3ee', fontSize: 10, fontWeight: '900', marginBottom: 6 },
  lessonText: { color: '#fff', fontStyle: 'italic', fontSize: 15, lineHeight: 22 },
  styleText: { color: '#fff', fontSize: isMobile ? 15 : 17, lineHeight: 26 }
});

const ascendantData = {
  Aries: {
    impression: "You project an aura of raw, pioneering vitality that is almost impossible to ignore. People perceive you as a kinetic force—someone who meets life head-on with a sharp, alert presence. You often give off a competitive edge and a brave spirit before you even speak, signaling to the world that you are a person of action rather than deliberation.",
    traits: ['Dynamic', 'Assertive', 'Brave'],
    social: "You enter social spheres with a 'first-responder' energy, instinctively taking the lead when environments become stagnant. You possess a transparent, high-speed approach to social interaction; people always know where they stand with you because you lack a 'hidden' agenda.",
    lesson: "To learn that true strength lies in conscious vulnerability and patience, rather than relying solely on the power of the initial strike.",
    style: "Action-Oriented Minimalism. Your aesthetic is defined by velocity and sharp edges. You gravitate toward high-performance fabrics, sleek leathers, and 'combat-ready' silhouettes that allow for total freedom of movement. You look best in bold, saturated primaries—specifically Mars-red, charcoal, and optic white. Your style isn't about decoration; it's about the power of the strike. Think tailored blazers with sharp shoulders or high-end technical streetwear."   },
  Taurus: {
    impression: "You project an immense, grounding calm that acts as a stabilizer for the room. Others perceive you as reliable, unshakeable, and deeply rooted. There is a silent strength to your presence that suggests you cannot be rushed, pushed, or intimidated into a path that doesn't feel naturally aligned with your pace.",
    traits: ['Grounded', 'Steadfast', 'Sensual'],
    social: "Your social mask is one of profound sensory observation. You act as a gravitational anchor for more scattered energies, often being the one people turn to when they need a sense of permanence or practical wisdom.",
    lesson: "To realize that your worth is an intrinsic internal frequency and does not depend on the accumulation of external material stability or 'sameness'.",
    style: "Quiet Luxury & Earthbound Sensuality. You are the master of 'touch-me' fabrics. Your wardrobe is built on the foundation of organic textures: heavy silks, high-thread-count cottons, and buttery suedes. You prefer a timeless, curated aesthetic over passing trends, sticking to a palette of moss greens, copper, and rich creams. Your silhouette is often structured but soft, emphasizing quality over quantity and a sense of permanent, unshakeable value."   },
  Gemini: {
    impression: "You radiate a restless, electric intelligence and a sparkling, multi-faceted wit. To others, you appear perpetually youthful, approachable, and mentally agile—the 'forever student' of the zodiac. You give the impression that your mind is working at twice the speed of the average person.",
    traits: ['Agile', 'Curious', 'Expressive'],
    social: "You function as the 'Social Messenger,' the vital connective tissue between disparate groups of people. You move through crowds with a light, airy touch, bridging gaps through shared information and interesting questions.",
    lesson: "To bridge the gap between scattered curiosity and the pursuit of a singular, profound Truth that transcends mere facts.",
    style: "Kinetic & Multi-Faceted Expression. Your style is a language that changes as fast as your mind. You excel at 'mix-and-match' fashion—pairing high-end labels with thrifted finds. You gravitate toward light, breathable fabrics and patterns that create visual movement, like stripes or geometric prints. Your color palette is electric and airy: bright yellows, silver, and sky blue. You love accessories that spark conversation, from statement eyewear to rings that catch the light when you gesture."   },
  Cancer: {
    impression: "You project an aura of gentle sensitivity and protective warmth that feels like a psychic balm. You appear approachable yet intuitively guarded, as if you are constantly sensing the emotional temperature of the room before fully stepping into the light. People feel a sense of 'home' in your presence.",
    traits: ['Nurturing', 'Intuitive', 'Protective'],
    social: "Your social mask is a protective, nurturing shell. You prioritize emotional safety and deep, ancestral-feeling connections, often acting as the unofficial 'caretaker' or emotional compass of your social circle.",
    lesson: "To learn the art of emotional boundaries—protecting your sensitive heart without building impossible walls that keep genuine love at a distance.",
    style: "Luminous & Protective Chic. Your wardrobe acts as a soft sanctuary. You are drawn to enveloping silhouettes—oversized knits, flowing midi-skirts, and layers that feel like a hug. You look best in 'Lunar' materials: satins that catch the light, iridescent finishes, and soft wools. Your palette consists of shimmering silvers, sea-foam greens, and pearlescent whites. You often incorporate vintage jewelry or heirloom pieces that carry a deep, emotional history."   },
  Leo: {
    impression: "You radiate a majestic, solar confidence that naturally pulls the eye toward you. There is an undeniable dramatic flair to your presence; you don't just enter a room, you 'appear' within it. Others perceive you as warm, noble, and deeply creative even before you've shared your talents.",
    traits: ['Magnetic', 'Radiant', 'Generous'],
    social: "Your social mask is radiant and performative. You naturally gravitate toward the center of the social solar system, not out of ego, but because your warmth provides a necessary light that encourages others to shine as well.",
    lesson: "To find the internal sovereignty to shine for the pure joy of existence, rather than performing for the external validation of an audience.",
    style: "Sovereign & Dramatic Presence. You dress for the spotlight, even in casual settings. Your silhouette is designed to command attention, featuring bold collars, 'look-at-me' prints, and voluminous shapes. You gravitate toward the regal: gold hardware, faux furs, and heavy brocades. Your power colors are solar-based: burnished golds, royal purples, and deep oranges. For you, fashion is a performance of the soul, and you are never afraid of being 'too much'."   },
  Virgo: {
    impression: "You project an aura of quiet precision, health-consciousness, and understated intelligence. You are perceived as exceptionally observant, analytical, and 'put-together'. There is a refreshing clarity to your presence that suggests efficiency and a keen eye for detail.",
    traits: ['Analytical', 'Refined', 'Diligent'],
    social: "Your social mask is reserved and thoughtfully helpful. You find social comfort in being useful; you are the one who notices what is missing or what needs fixing, providing solutions with a humble, clinical grace.",
    lesson: "To accept that 'perfect' is often the enemy of 'good' and to find the spiritual beauty in the inevitable messiness of the human experience.",
    style: "Meticulous & Refined Utility. Your aesthetic is the definition of 'stealth wealth.' Every seam must be perfect, and every accessory must have a function. You look best in tailored, crisp silhouettes—pencil skirts, button-down shirts with hidden plackets, and perfectly fitted trousers. Your palette is grounded and clinical: slate grey, navy, and forest green. You avoid the gaudy, preferring the quiet power of a high-quality watch or a perfectly organized, structured leather bag."   },
  Libra: {
    impression: "You project an aura of effortless grace, aesthetic balance, and sophisticated social harmony. You have a preternatural ability to mirror the best in others, making everyone you encounter feel seen and comfortable. You appear as the personification of 'the middle way'.",
    traits: ['Harmonious', 'Diplomatic', 'Graceful'],
    social: "You are an expert at social lubrication. Your primary goal is the maintenance of aesthetic and interpersonal peace, navigating complex social dynamics with a diplomat’s touch and a poet's eye for beauty.",
    lesson: "To understand that real harmony sometimes requires the courage to engage in necessary conflict and to speak your own truth regardless of the 'balance'.",
    style: "Harmonious & Artistic Symmetry. You are the architect of balance. Your style focuses on proportion and the way fabrics drape against the body. You gravitate toward romantic but balanced silhouettes: pleated skirts, wrap dresses, and tailored coats in soft suedes. Your color story is one of sophisticated pastels—dusty rose, lavender, and champagne. You have a preternatural eye for jewelry that mirrors your facial symmetry, preferring pieces that are delicate but masterfully crafted."   },
  Scorpio: {
    impression: "You project a magnetic, obsidian-like mystery that feels both protective and piercing. You are a 'detective of the soul,' possessing a gaze that suggests you see far beneath the surface of things. Others often feel a sense of 'all or nothing' intensity when they first meet you.",
    traits: ['Intense', 'Perceptive', 'Magnetic'],
    social: "You employ a 'Psychic Armor' in social settings. You are constantly, silently analyzing power dynamics and hidden motives, preferring to remain a mystery until you have fully vetted the safety of the environment.",
    lesson: "To learn that true power is found in the ability to forgive and transform, rather than in the strategic ability to control or defend.",
    style: "Obsidian Armor & Magnetic Mystery. Your style is designed to protect your energy while drawing others in. You look best in 'shrouded' silhouettes: high necklines, trench coats, and deep hoods. You gravitate toward textures that suggest depth—black leather, dark velvet, and lace. Your palette is midnight-inspired: deep burgundy, obsidian black, and plum. Your look is often punctuated by a 'piercing' detail, like a sharp stiletto heel or a single, intense piece of silver jewelry."   },
  Sagittarius: {
    impression: "You radiate a 'larger-than-life' optimism and a restless, adventurous enthusiasm. You strike others as an eternal seeker or a philosophical traveler who is always halfway to the next big adventure. There is a sense of 'infinite space' in your personality.",
    traits: ['Expansive', 'Honest', 'Adventurous'],
    social: "You are the 'Jovial Traveler.' You navigate the world with a radical, sometimes startling honesty and a great sense of humor, often acting as the philosopher who reminds the group of the 'Big Picture'.",
    lesson: "To find the sacred wisdom hidden in the small, present details of life rather than always chasing the promise of the distant horizon.",
    style: "Global Nomad & Freedom-Focused. You dress for a life lived on the move. Your silhouette is relaxed and expansive—wide-leg trousers, ponchos, and breathable linens that work in any climate. You love eclectic, 'souvenir' fashion: patterns gathered from world travels and rugged outdoor gear that looks high-fashion. Your palette is as broad as the horizon: royal blue, burnt sienna, and bright purple. You value the 'hunt' for a unique piece more than the label on the tag."   },
  Capricorn: {
    impression: "You project an aura of quiet seriousness, competence, and time-honored authority. You are perceived as a mature, reliable figure who has a plan for everything. There is a weight to your presence that suggests you have already climbed the mountains others are still fearing.",
    traits: ['Disciplined', 'Strategic', 'Reserved'],
    social: "Your social mask is cool, professional, and slightly detached. You prioritize respect and reputation, moving through social circles with a calculated grace that values quality over quantity in your connections.",
    lesson: "To realize that showing your internal emotional landscape is not a weakness, but a vital component of heart-centered leadership.",
    style: "Structural Authority & Heritage Chic. You dress like the CEO of your own life. Your silhouette is architectural and high-pressure—well-structured blazers, trench coats with heavy epaulets, and heritage tweeds. You gravitate toward symbols of longevity: pinstripes, camel hair, and heavy wool. Your palette is traditional and powerful: charcoal, camel, and black. You look best in 'investment' pieces that look better with age, signaling a soul that values status and structural integrity."   },
  Aquarius: {
    impression: "You project a brilliant, somewhat detached eccentricity. You strike others as a true original—a visionary who exists slightly outside the standard mold of society. People often sense your intellectual independence and your commitment to the collective before they know your name.",
    traits: ['Unconventional', 'Altruistic', 'Visionary'],
    social: "You are the 'Friendly Outsider.' You use your intellect as a social bridge, engaging people in discussions about progress and the future, though you always maintain a certain amount of personal 'space'.",
    lesson: "To learn how to connect with the individual human heart as deeply and passionately as you connect with abstract human ideals.",
    style: "Systematic Rebellion & Futuristic Vision. Your style is a 'glitch' in the matrix. You are the first to wear new technology—from LED-integrated fabrics to recycled ocean plastics. Your silhouette is often asymmetrical and experimental, breaking all the standard rules of proportion. You look best in electric and neon accents paired with metallic silvers and deep cosmic blues. You don't follow trends; you create the blueprint for the trends that everyone else will be wearing in five years."   },
  Pisces: {
    impression: "You radiate an ethereal, dreamy sensitivity that feels slightly 'out of time'. You possess a soft-focus quality that makes you appear profoundly non-judgmental and compassionate. People often feel they can tell you their deepest secrets within minutes of meeting you.",
    traits: ['Ethereal', 'Compassionate', 'Imaginative'],
    social: "You are the ultimate 'Social Chameleon,' possessing a porous energy that allows you to mirror the emotions around you. You move through the world like water, finding the path of least resistance and maximum empathy.",
    lesson: "To find the spiritual discipline to stay grounded in your own reality while maintaining your beautiful connection to the divine infinite.",
    style: "Ethereal & Oceanic Fluidity. You look as though you’ve just stepped out of a dream or a tide pool. Your silhouette is fluid and amorphous—sheer overlays, wide-set sleeves, and long, trailing hemlines. You gravitate toward textures that feel liquid: silk chiffons, sequins that mimic fish scales, and mohair. Your palette is aqueous: sea-glass green, misty violet, and iridescent blues. You look best in 'soft-focus' fashion that blurs the lines between your body and the environment."   }
};

export default AscendantScreen;