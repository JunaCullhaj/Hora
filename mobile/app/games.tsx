import React, { useMemo, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  Dimensions, 
  StatusBar,
  Animated,
  Platform
} from 'react-native';
import { Moon, Flame, Sparkles, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, Stack } from 'expo-router';
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const GAMES = [
  {
    id: 'star-matcher',
    title: 'Star Matcher',
    tag: 'Featured',
    desc: 'Connect constellations and unlock your daily fortune.',
    image: require('../assets/images/starmatcher.png'),
    link: '/starmatcher'
  },
  {
    id: 'zodiac-quest',
    title: 'Zodiac Quest',
    tag: 'New',
    desc: 'A narrative adventure based on your unique natal chart.',
    image: { uri: 'https://images.unsplash.com/photo-1502134249126-9f3755a50d78?q=80&w=2000' },
    link: '/zodiacquest'
  }
];

const QUIZZES = [
  { title: 'What is your Moon Energy?', icon: <Moon size={isMobile ? 18 : 22} color="#a855f7" />, info: '10 Qs • 5 Min', link: '/moonenergyquiz' },
  { title: 'Discover your Soul Element', icon: <Flame size={isMobile ? 18 : 22} color="#a855f7" />, info: '8 Qs • 3 Min', link: '/soulelementquiz' },
  { title: 'Your Past Life Career', icon: <Sparkles size={isMobile ? 18 : 22} color="#a855f7" />, info: '12 Qs • 6 Min', link: '/pastlifecareerquiz' },
];

const GamesScreen = () => {
  const router = useRouter();
  const scrollY = useRef(new Animated.Value(0)).current;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />
      <Navbar scrollY={scrollY} />

      <Animated.ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        <PageWrapper>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Cosmic Arcade</Text>
            <Text style={styles.headerSubtitle}>Interactive experiences to align your energy.</Text>
          </View>

          {/* Featured Games Section */}
          <View style={styles.section}>
            {GAMES.map((game) => (
              <TouchableOpacity 
                key={game.id} 
                activeOpacity={0.9}
                onPress={() => router.push(game.link as any)}
                style={styles.gameCard}
              >
                <LinearGradient
                  colors={['#141419', '#1a1025']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gameGradient}
                >
                  <View style={styles.gameInfo}>
                    <View style={styles.tagContainer}>
                      <Text style={styles.tagText}>{game.tag}</Text>
                    </View>
                    <Text style={styles.gameTitle}>{game.title}</Text>
                    <Text style={styles.gameDesc} numberOfLines={2}>{game.desc}</Text>
                  </View>
                  
                  <View style={styles.imageContainer}>
                     <Image source={game.image} style={styles.gameImage} resizeMode="cover" />
                     <LinearGradient 
                        colors={['#141419', 'transparent']} 
                        start={{x: 0, y: 0}} end={{x: 1, y: 0}} 
                        style={StyleSheet.absoluteFill} 
                      />
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>

          {/* Quizzes Section */}
          <View style={styles.quizHeader}>
            <Text style={styles.sectionTitle}>Mystical Quizzes</Text>
            <Text style={styles.headerSubtitle}>Short tests to reveal hidden truths.</Text>
          </View>

          <View style={styles.quizGrid}>
            {QUIZZES.map((quiz, index) => (
              <TouchableOpacity 
                key={index} 
                style={styles.quizCard}
                onPress={() => router.push(quiz.link as any)}
              >
                <View style={styles.quizIconContainer}>
                  {quiz.icon}
                </View>
                <View style={styles.quizContent}>
                  <Text style={styles.quizTitle}>{quiz.title}</Text>
                  <Text style={styles.quizInfo}>{quiz.info}</Text>
                </View>
                <ChevronRight size={16} color="rgba(255,255,255,0.2)" />
              </TouchableOpacity>
            ))}
          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', backgroundColor: '#050505' },
  scrollContent: { 
    paddingTop: Platform.OS === 'ios' ? 140 : 110, 
    paddingBottom: 0
  },
  header: { 
    marginBottom: isMobile ? 25 : 35,
    paddingHorizontal: isMobile ? 20 : 0 
  },
  wrapperOverride: {
    marginBottom: 0,
    paddingBottom: 0
  },
  quizHeader: { 
    marginBottom: 20, 
    marginTop: 10,
    paddingHorizontal: isMobile ? 20 : 0 
  },
  headerTitle: { 
    fontSize: isMobile ? 36 : 60, 
    fontWeight: 'bold', 
    color: '#fff', 
    letterSpacing: -1 
  },
  sectionTitle: { 
    fontSize: isMobile ? 28 : 40, 
    fontWeight: 'bold', 
    color: '#fff', 
    letterSpacing: -1 
  },
  headerSubtitle: { 
    fontSize: isMobile ? 16 : 22, 
    color: 'rgba(255,255,255,0.4)', 
    marginTop: 8,
    fontWeight: '300'
  },
  section: { 
    gap: 15, 
    marginBottom: 40,
    paddingHorizontal: isMobile ? 20 : 0 
  },
  gameCard: { 
    borderRadius: 24, 
    overflow: 'hidden', 
    borderWidth: 1, 
    borderColor: 'rgba(168, 85, 247, 0.2)',
    height: isMobile ? 150 : 180,
    backgroundColor: 'black'
  },
  gameGradient: { flex: 1, flexDirection: 'row' },
  gameInfo: { 
    flex: isMobile ? 1.5 : 1.2, 
    padding: isMobile ? 15 : 20, 
    justifyContent: 'center', 
    zIndex: 10 
  },
  tagContainer: { 
    backgroundColor: '#a855f7', 
    alignSelf: 'flex-start', 
    paddingHorizontal: 8, 
    paddingVertical: 3, 
    borderRadius: 8, 
    marginBottom: 8 
  },
  tagText: { color: '#fff', fontSize: isMobile ? 10 : 12, fontWeight: 'bold', textTransform: 'uppercase' },
  gameTitle: { color: '#fff', fontSize: isMobile ? 22 : 30, fontWeight: 'bold' },
  gameDesc: { color: 'rgba(255,255,255,0.5)', fontSize: isMobile ? 13 : 16, marginTop: 4, lineHeight: 18 },
  imageContainer: { flex: 1, position: 'relative' },
  gameImage: { width: '100%', height: '100%', opacity: 0.6 },
  quizGrid: { 
    gap: 12,
    paddingHorizontal: isMobile ? 20 : 0,
    marginBottom: 20 
  },
  quizCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.03)', 
    padding: isMobile ? 15 : 20, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  quizIconContainer: { 
    width: isMobile ? 40 : 50, 
    height: isMobile ? 40 : 50, 
    backgroundColor: 'rgba(168, 85, 247, 0.1)', 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center' ,
    marginBottom: 10
  },
  quizContent: { flex: 1, marginLeft: isMobile ? 12 : 15 },
  quizTitle: { color: '#fff', fontSize: isMobile ? 15 : 16, fontWeight: '600' },
  quizInfo: { 
    color: '#a855f7', 
    fontSize: 9, 
    marginTop: 4, 
    fontWeight: 'bold', 
    textTransform: 'uppercase',
    letterSpacing: 1
  }
});

export default GamesScreen;