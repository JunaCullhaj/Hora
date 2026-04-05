import React, { useEffect, useRef, useState } from 'react';
import { 
  View, 
  Text, 
  Animated, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions, 
  ActivityIndicator,
  Platform
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Briefcase, Trophy, Globe, ArrowLeft, Star } from 'lucide-react-native';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isSmallDevice = SCREEN_WIDTH < 380;

const MCScreen = () => {
  const { signName } = useLocalSearchParams<{ signName: string }>();
  const router = useRouter();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [loading] = useState(false);

  const mcSign = (signName || 'Capricorn').charAt(0).toUpperCase() + (signName || 'Capricorn').slice(1).toLowerCase();
  const currentData = mcData[mcSign] || mcData['Capricorn'];

  // --- AMBIENT STAR ANIMATION ---
  const stars = useRef(
    Array.from({ length: 30 }).map(() => ({
      x: Math.random() * SCREEN_WIDTH,
      y: Math.random() * SCREEN_HEIGHT,
      opacity: new Animated.Value(Math.random()),
    }))
  ).current;

  useEffect(() => {
    stars.forEach(s => {
      const pulse = () => {
        Animated.sequence([
          Animated.timing(s.opacity, { 
            toValue: 1, 
            duration: 2000 + Math.random() * 2000, 
            useNativeDriver: true 
          }),
          Animated.timing(s.opacity, { 
            toValue: 0.2, 
            duration: 2000 + Math.random() * 2000, 
            useNativeDriver: true 
          }),
        ]).start(() => pulse());
      };
      pulse();
    });
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#818CF8" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      {/* Background Stars Layer */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {stars.map((s, i) => (
          <Animated.View 
            key={i} 
            style={[styles.star, { left: s.x, top: s.y, opacity: s.opacity }]} 
          />
        ))}
      </View>

      <Animated.ScrollView 
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <PageWrapper>
          <View style={styles.main}>
            {/* Navigation */}
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={18} color="#818CF8" />
              <Text style={styles.backText}>ARCHITECTURES</Text>
            </TouchableOpacity>

            {/* Header Section */}
            <View style={styles.header}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>THE ZENITH</Text>
              </View>
              <Text style={styles.title}>{mcSign.toUpperCase()} MC</Text>
              <Text style={styles.description}>
                The Midheaven represents your soul's highest ambition and the "Public Mask" you wear at the peak of your career.
              </Text>
            </View>

            {/* Legacy Card */}
            <GlassCard icon={<Trophy size={20} color="#818CF8" />} title="PUBLIC LEGACY">
              <Text style={styles.cardBodyText}>{currentData.legacy}</Text>
            </GlassCard>

            {/* Career Card */}
            <GlassCard icon={<Briefcase size={20} color="#818CF8" />} title="CAREER PATH">
              <Text style={styles.cardBodyText}>{currentData.career}</Text>
              <View style={styles.vocationGrid}>
                {currentData.vocation.map((v: string) => (
                  <View key={v} style={styles.vocationBadge}>
                    <Text style={styles.vocationText}>{v.toUpperCase()}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>

            {/* Public Image & Apex Row */}
            <View style={styles.row}>
              <View style={[styles.glassSmall, { flex: 1.1 }]}>
                  <Star size={18} color="#818CF8" style={{marginBottom: 10}}/>
                  <Text style={styles.smallTitle}>PUBLIC BRAND</Text>
                  <Text style={styles.smallBodyText}>{currentData.style}</Text>
              </View>
              
              <View style={styles.apexCard}>
                  <Globe color="rgba(255,255,255,0.4)" size={28} />
                  <View>
                    <Text style={styles.apexTitle}>The Apex</Text>
                    <Text style={styles.apexBody}>Your frequency in history.</Text>
                  </View>
              </View>
            </View>
            <View style={{height: 100}} />
          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

// --- SUB-COMPONENTS ---
const GlassCard = ({ icon, title, children }: any) => (
  <View style={styles.glassCard}>
    <View style={styles.cardHeader}>
      <View style={styles.iconContainer}>{icon}</View>
      <Text style={styles.cardLabel}>{title}</Text>
    </View>
    {children}
  </View>
);

// --- STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020202' },
  centered: { flex: 1, backgroundColor: '#020202', justifyContent: 'center', alignItems: 'center' },
  star: { position: 'absolute', width: 2, height: 2, backgroundColor: '#FFF', borderRadius: 1 },
  scrollContainer: { paddingBottom: 0 },
  
  main: { 
    paddingTop: Platform.OS === 'ios' ? 120 : 100, 
    paddingHorizontal: 20,
    marginBottom: 40
  },

  backButton: { flexDirection: 'row', alignItems: 'center', marginBottom: 30, gap: 8 },
  backText: { color: '#818CF8', fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  
  header: { marginBottom: 40 },
  badge: { 
    alignSelf: 'flex-start', 
    backgroundColor: 'rgba(99, 102, 241, 0.1)', 
    borderWidth: 1, 
    borderColor: 'rgba(99, 102, 241, 0.3)', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 20,
    marginBottom: 15 
  },
  badgeText: { color: '#818CF8', fontSize: 9, fontWeight: '900', letterSpacing: 2 },
  title: { 
    fontSize: isSmallDevice ? 36 : 44, 
    fontWeight: '900', 
    color: '#fff', 
    letterSpacing: -1.5 
  },
  description: { 
    color: '#94A3B8', 
    fontSize: 16, 
    lineHeight: 24, 
    marginTop: 15, 
    fontWeight: '300' 
  },

  glassCard: { 
    backgroundColor: 'rgba(255,255,255,0.03)', 
    borderRadius: 30, 
    padding: 25, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 15
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  iconContainer: { 
    padding: 10, 
    backgroundColor: 'rgba(99, 102, 241, 0.1)', 
    borderRadius: 12, 
    marginRight: 12 
  },
  cardLabel: { color: '#818CF8', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  cardBodyText: { color: '#E2E8F0', fontSize: 16, lineHeight: 26, fontWeight: '400' },

  vocationGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 20 },
  vocationBadge: { 
    backgroundColor: 'rgba(99, 102, 241, 0.08)', 
    borderWidth: 1, 
    borderColor: 'rgba(99, 102, 241, 0.15)', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 20 
  },
  vocationText: { color: '#A5B4FC', fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },

  row: { flexDirection: 'row', gap: 12, marginTop: 5 },
  glassSmall: { 
    backgroundColor: 'rgba(255,255,255,0.03)', 
    borderRadius: 25, 
    padding: 20, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.08)' 
  },
  smallTitle: { color: '#818CF8', fontSize: 9, fontWeight: '900', marginBottom: 8, letterSpacing: 1 },
  smallBodyText: { color: '#94A3B8', fontSize: 13, lineHeight: 18 },

  apexCard: { 
    flex: 1,
    backgroundColor: '#4F46E5', 
    borderRadius: 25, 
    padding: 20, 
    justifyContent: 'space-between',
  },
  apexTitle: { color: '#FFF', fontWeight: '900', fontSize: 18, letterSpacing: -0.5 },
  apexBody: { color: 'rgba(255,255,255,0.9)', fontSize: 11, marginTop: 4, lineHeight: 15 }
});

const mcData: Record<string, any> = {
  Aries: {
    description: "The Independent Pioneer",
    legacy: "Your public legacy is one of courage and initiation. You are known as a 'disruptor' who isn't afraid to be the first to try something dangerous or new. You command respect through sheer audacity.",
    career: "Thrives in competitive environments, startups, or solo-entrepreneurship. You need a career where you can lead the charge and see immediate results of your actions.",
    style: "Professional Authority. Your public image is sharp, high-energy, and decisive. You don't 'network'—you conquer opportunities.",
    vocation: ["Entrepreneur", "Military Leader", "Athlete", "Emergency Surgeon"]
  },
  Taurus: {
    description: "The Material Architect",
    legacy: "You are recognized for your endurance and your ability to build things that last for generations. Your reputation is one of absolute reliability and aesthetic mastery.",
    career: "Drawn to finance, real estate, luxury goods, or the arts. You need a career that offers tangible growth and physical beauty.",
    style: "Stable & Sensual. Your public brand is one of 'Quiet Luxury'. People trust you because you project a sense of permanence.",
    vocation: ["Architect", "Financial Advisor", "Art Curator", "Estate Manager"]
  },
  Gemini: {
    description: "The Information Alchemist",
    legacy: "Your legacy is built on the movement of ideas. You are known as a master communicator who can translate complex concepts for the masses. Your reputation is 'the person who knows everything'.",
    career: "Excels in media, journalism, teaching, or tech. You need a vocation with constant variety and social interaction.",
    style: "Agile & Witty. Your public persona is youthful and intellectually sharp. You are seen as the ultimate connector of people.",
    vocation: ["Journalist", "PR Strategist", "Translator", "Software Dev"]
  },
  Cancer: {
    description: "The Public Guardian",
    legacy: "You are known for your emotional intelligence and your ability to nurture the collective. Your reputation is one of deep intuition and protective leadership.",
    career: "Drawn to psychology, hospitality, healthcare, or family-run empires. You succeed when you feel an emotional connection to your work.",
    style: "Empathetic & Instinctive. Your public image is warm but private. People feel 'safe' under your professional guidance.",
    vocation: ["Psychotherapist", "Chef", "Historian", "Social Worker"]
  },
  Leo: {
    description: "The Creative Sovereign",
    legacy: "Your public life is a performance of the soul. You are known for your charisma, your grand visions, and your ability to inspire others through your creative light.",
    career: "Thrives in the performing arts, high-level management, or any role that allows you to be the 'face' of a brand.",
    style: "Radiant & Noble. Your public brand is dramatic and warm. You command the room naturally and expect to be treated with dignity.",
    vocation: ["Creative Director", "Actor", "CEO", "Motivational Speaker"]
  },
  Virgo: {
    description: "The Master Craftsman",
    legacy: "Your reputation is built on the foundation of flawless execution and service. You are known as the person who can fix what is broken and perfect what is messy.",
    career: "Excels in data analysis, scientific research, editorial work, or wellness. You need a career that demands technical integrity.",
    style: "Crisp & Functional. Your public image is understated and impeccable. You are respected for your competence, not your ego.",
    vocation: ["Editor", "Scientist", "Wellness Expert", "Systems Analyst"]
  },
  Libra: {
    description: "The Social Diplomat",
    legacy: "Your public legacy is one of justice and aesthetic harmony. You are known as a fair judge and a master of interpersonal relations.",
    career: "Drawn to law, fashion, interior design, or mediation. You succeed when you are bringing two opposing sides into balance.",
    style: "Polished & Balanced. Your public brand is elegant and approachable. You are the 'face' that everyone likes and respects.",
    vocation: ["Lawyer", "Fashion Designer", "Mediator", "Art Dealer"]
  },
  Scorpio: {
    description: "The Transformative Powerhouse",
    legacy: "You are known for your ability to handle crises and see into the shadows. Your reputation is one of intense, magnetic power and strategic silence.",
    career: "Excels in investigative work, deep finance, research, or the occult. You thrive in careers that require 'detective' work.",
    style: "Intense & Mysterious. Your public persona is private and high-stakes. People are often slightly intimidated by your focus.",
    vocation: ["Investigator", "Surgeon", "Crisis Manager", "Researcher"]
  },
  Sagittarius: {
    description: "The Philosophical Voyager",
    legacy: "Your reputation is one of wisdom, truth-seeking, and expansion. You are known as a person of 'The Big Picture' who pushes boundaries.",
    career: "Drawn to higher education, travel, publishing, or law. You need a career that offers freedom and constant learning.",
    style: "Expansive & Honest. Your public brand is adventurous and blunt. You are seen as the teacher or the prophet of your field.",
    vocation: ["Professor", "Travel Writer", "Publisher", "Global Consultant"]
  },
  Capricorn: {
    description: "The Strategic General",
    legacy: "The Midheaven is the natural home of Capricorn. Your legacy is one of peak achievement, structural power, and immense public respect.",
    career: "Thrives in government, corporate leadership, or tradition-based industries. You are built for the long, hard climb to the top.",
    style: "Authoritative & Timeless. Your public persona is serious and high-status. You are the embodiment of professional success.",
    vocation: ["Politician", "Executive", "Architect", "Judge"]
  },
  Aquarius: {
    description: "The Radical Visionary",
    legacy: "Your public legacy is one of innovation and social progress. You are known as a rebel who works for the benefit of the future collective.",
    career: "Excels in humanitarian work, science, technology, or social activism. You need a career that allows you to break rules.",
    style: "Unconventional & Electric. Your public brand is unique and intellectual. You are seen as the genius who sees what's coming.",
    vocation: ["Social Activist", "Scientist", "Tech Innovator", "Futurist"]
  },
  Pisces: {
    description: "The Mystic Visionary",
    legacy: "Your public reputation is ethereal and compassionate. You are known for your artistic soul and your ability to tap into the collective dream.",
    career: "Drawn to the arts, healing, spiritual work, or photography. You succeed when you can bring magic into the mundane world.",
    style: "Fluid & Compassionate. Your public persona is soft-focus and non-threatening. You are respected for your soul, not your metrics.",
    vocation: ["Artist", "Spiritual Healer", "Photographer", "Film Director"]
  }
};

export default MCScreen;