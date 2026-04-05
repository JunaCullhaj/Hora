import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  LayoutAnimation,
  Platform,
  UIManager,
  Animated,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Stack } from 'expo-router';
import { RotateCcw, Star as StarIcon, Trophy, Activity } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// --- RESPONSIVE CONSTANTS ---
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;
const CARD_MARGIN = isMobile ? 6 : 8;

// Keep original 110 for desktop, scale down for mobile
const getCardSize = () => {
  if (!isMobile) return 110;
  // Fits 3 columns comfortably on most phones
  return (SCREEN_WIDTH - 60) / 3; 
};

const CARD_SIZE = getCardSize();

const constellations = [
  { name: 'Orion', symbol: '⭐', fortune: 'Courage awaits you' },
  { name: 'Leo', symbol: '🦁', fortune: 'Leadership calls' },
  { name: 'Scorpio', symbol: '🦂', fortune: 'Transformation comes' },
  { name: 'Phoenix', symbol: '🔥', fortune: 'Rise and renew' },
  { name: 'Dragon', symbol: '🐉', fortune: 'Power awakens' },
  { name: 'Swan', symbol: '🦢', fortune: 'Grace flows' }
];

const StarMatcher = () => {
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [message, setMessage] = useState('');
  const [matched, setMatched] = useState<number[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [cards, setCards] = useState<any[]>([]);
  
  const scrollY = useRef(new Animated.Value(0)).current;

  const stars = useMemo(() => 
    Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      size: Math.random() * 2 + 0.5,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      opacity: Math.random() * 0.6 + 0.2,
    })), []);

  useEffect(() => {
    initializeGame();
  }, [level]);

  const initializeGame = () => {
    const pairsCount = Math.min(2 + level, 6); 
    const selected = constellations.slice(0, pairsCount);
    const gameCards = [...selected, ...selected]
      .sort(() => Math.random() - 0.5)
      .map((card, index) => ({ ...card, id: index }));

    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    setCards(gameCards);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setMessage('');
  };

  const handleCardClick = (index: number) => {
    if (flipped.includes(index) || matched.includes(index) || flipped.length === 2) return;
    
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);
    setMoves(prev => prev + 1);

    if (newFlipped.length === 2) {
      const [first, second] = newFlipped;
      if (cards[first].name === cards[second].name) {
        const newMatched = [...matched, first, second];
        setMatched(newMatched);
        setFlipped([]);
        setScore(prev => prev + 10 * level);
        setMessage(`✨ ${cards[first].name} Aligned!`);
        if (newMatched.length === cards.length) {
          setMessage(`🌌 Level ${level} Complete!`);
          setTimeout(() => setLevel(prev => prev + 1), 1500);
        }
      } else {
        setMessage('Try again...');
        setTimeout(() => { setFlipped([]); setMessage(''); }, 1000);
      }
    }
  };

  return (
    <View style={styles.mainContainer}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />
      <Navbar scrollY={scrollY} />
      
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {stars.map((star) => (
          <View 
            key={star.id} 
            style={[
                styles.star, 
                { 
                    top: star.top as any, 
                    left: star.left as any, 
                    width: star.size, 
                    height: star.size, 
                    opacity: star.opacity 
                }
            ]} 
          />
        ))}
      </View>

      <PageWrapper>
        <Animated.ScrollView 
          contentContainerStyle={styles.scrollContent}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Star Matcher</Text>
            <Text style={styles.headerSubtitle}>Sync the constellations to reveal your path</Text>
          </View>

          <View style={styles.statsWrapper}>
            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Trophy size={isMobile ? 12 : 14} color="#a855f7" />
                <Text style={styles.statLabel}>SCORE</Text>
                <Text style={styles.statValue}>{score}</Text>
              </View>
              <View style={styles.statBox}>
                <StarIcon size={isMobile ? 12 : 14} color="#a855f7" />
                <Text style={styles.statLabel}>LEVEL</Text>
                <Text style={styles.statValue}>{level}</Text>
              </View>
              <View style={styles.statBox}>
                <Activity size={isMobile ? 12 : 14} color="#a855f7" />
                <Text style={styles.statLabel}>MOVES</Text>
                <Text style={styles.statValue}>{moves}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.messageText}>{message || " "}</Text>

          {/* Grid optimized for both web/mobile */}
          <View style={styles.gridContainer}>
            {cards.map((card, index) => {
              const isFlipped = flipped.includes(index) || matched.includes(index);
              const isMatched = matched.includes(index);
              return (
                <TouchableOpacity
                  key={index}
                  activeOpacity={0.7}
                  onPress={() => handleCardClick(index)}
                  disabled={isMatched}
                  style={[
                    styles.card,
                    { width: CARD_SIZE, height: CARD_SIZE },
                    isFlipped ? styles.cardFlipped : styles.cardBack,
                    isMatched && { opacity: 0.2, borderColor: 'transparent' }
                  ]}
                >
                  <Text style={[styles.cardSymbol, { fontSize: isMobile ? 30 : 38 }]}>
                    {isFlipped ? card.symbol : '?'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {matched.length > 0 && (
            <View style={styles.fortuneWrapper}>
              <Text style={styles.fortuneHeader}>💫 Celestial Insights</Text>
              {matched.filter((_, i) => i % 2 === 0).map(id => (
                <View key={id} style={styles.fortuneItem}>
                  <View style={styles.fortuneIconBox}>
                    <Text style={styles.fortuneSymbol}>{cards[id].symbol}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fortuneName}>{cards[id].name}</Text>
                    <Text style={styles.fortuneText}>"{cards[id].fortune}"</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity 
            style={styles.resetButton} 
            onPress={() => { setScore(0); setLevel(1); initializeGame(); }}
          >
            <LinearGradient 
              colors={['#a855f7', '#3b82f6']} 
              start={{ x: 0, y: 0 }} 
              end={{ x: 1, y: 0 }} 
              style={styles.resetGradient}
            >
              <RotateCcw size={20} color="white" />
              <Text style={styles.resetText}>Reset Journey</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.ScrollView>
      </PageWrapper>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#000' },
  star: { 
    position: 'absolute', 
    backgroundColor: '#fff', 
    borderRadius: 10,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 2,
  },
  scrollContent: { 
    padding: isMobile ? 15 : 20, 
    paddingTop: Platform.OS === 'ios' ? 140 : 110, 
    paddingBottom: 60 
  },
  header: { marginBottom: 25, alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: isMobile ? 32 : 45, fontWeight: 'bold', textAlign: 'center', letterSpacing: -1 },
  headerSubtitle: { color: 'rgba(255,255,255,0.4)', fontSize: isMobile ? 14 : 16, marginTop: 6, textAlign: 'center' },
  statsWrapper: { width: '100%', alignItems: 'center', marginBottom: 10 },
  statsGrid: { flexDirection: 'row', gap: 8, width: '100%', maxWidth: 800, justifyContent: 'center' },
  statBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', paddingVertical: 12, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  statLabel: { color: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: '900', marginTop: 4, letterSpacing: 0.5 },
  statValue: { color: 'white', fontSize: isMobile ? 16 : 18, fontWeight: 'bold' },
  messageText: { color: '#fde047', fontSize: 16, fontWeight: '600', textAlign: 'center', height: 24, marginVertical: 15 },
  
  // Updated for responsiveness:
  gridContainer: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'center', 
    alignItems: 'center',
    width: '100%',
    maxWidth: isMobile ? '100%' : 500, // Keeps it centered on desktop
    alignSelf: 'center'
  },
  card: { margin: CARD_MARGIN, borderRadius: isMobile ? 18 : 24, justifyContent: 'center', alignItems: 'center', borderWidth: 1, backgroundColor: '#0a0a0a' },
  cardBack: { borderColor: 'rgba(255,255,255,0.15)' },
  cardFlipped: { backgroundColor: '#161625', borderColor: '#a855f7' },
  cardSymbol: { color: 'white' },
  
  fortuneWrapper: { marginTop: 30, padding: isMobile ? 15 : 20, backgroundColor: 'rgba(168, 85, 247, 0.05)', borderRadius: 30, borderWidth: 1, borderColor: 'rgba(168, 85, 247, 0.2)' },
  fortuneHeader: { color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  fortuneItem: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 12, backgroundColor: 'rgba(255,255,255,0.03)', padding: 15, borderRadius: 20 },
  fortuneIconBox: { width: 50, height: 50, backgroundColor: 'rgba(168, 85, 247, 0.1)', borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  fortuneSymbol: { fontSize: 24 },
  fortuneName: { color: '#c084fc', fontWeight: 'bold', fontSize: 16 },
  fortuneText: { color: 'rgba(255,255,255,0.5)', fontSize: 13, fontStyle: 'italic', marginTop: 2 },
  resetButton: { marginTop: 30, borderRadius: 25, overflow: 'hidden', width: '100%', maxWidth: 600, alignSelf: 'center' },
  resetGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 18, gap: 10 },
  resetText: { color: 'white', fontSize: 18, fontWeight: 'bold', letterSpacing: 0.5 },
});

export default StarMatcher;