import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
  Animated,
  Platform,
} from 'react-native';
import { Stack } from 'expo-router';
import { RotateCcw, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

type AddWisdomChoice = {
  text: string;
  action: 'addWisdom';
  value: number;
  next: number;
  flavor: string;
};

type EndChoice = { text: string; action: 'end' };
type ZodiacChoice = AddWisdomChoice | EndChoice;
type ZodiacScene = { title: string; description: string; choices: ZodiacChoice[] };

const SCENES: ZodiacScene[] = [
    {
      title: 'The Cosmic Awakening',
      description: 'You find yourself in a mystical realm. The zodiac wheel spins above you, each sign glowing with divine energy.',
      choices: [
        { text: '🦁 Embrace the Leo fire (Bold & Courageous)', action: 'addWisdom', value: 10, next: 1, flavor: 'Your courage awakens' },
        { text: '♏ Channel Scorpio power (Deep & Mysterious)', action: 'addWisdom', value: 15, next: 1, flavor: 'You sense hidden truths' }
      ]
    },
    {
      title: 'The Guardian\'s Test',
      description: 'A celestial guardian blocks your path. She asks: "What is your greatest strength?"',
      choices: [
        { text: '♓ Compassion and intuition', action: 'addWisdom', value: 10, next: 2, flavor: 'The guardian smiles' },
        { text: '♈ Raw determination', action: 'addWisdom', value: 12, next: 2, flavor: 'The guardian nods' }
      ]
    },
    {
      title: 'The Cosmic Trial',
      description: 'Three trials await. Choose your path:',
      choices: [
        { text: '🌙 Moon Trial (Emotions & Intuition)', action: 'addWisdom', value: 15, next: 3, flavor: 'You understand your heart' },
        { text: '☀️ Sun Trial (Will & Purpose)', action: 'addWisdom', value: 15, next: 3, flavor: 'Your purpose clarifies' },
        { text: '⭐ Ascendant Trial (Transformation)', action: 'addWisdom', value: 20, next: 3, flavor: 'You transcend limitations' }
      ]
    },
    {
      title: 'Alignment Achieved',
      description: 'The cosmic forces recognize your alignment. You have proven yourself worthy.',
      choices: [
        { text: '✨ View Your Cosmic Reading', action: 'end' }
      ]
    }
];

const ZodiacQuest = () => {
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'result'>('intro');
  const [currentScene, setCurrentScene] = useState<number>(0);
  const [wisdom, setWisdom] = useState<number>(0);
  const [inventory, setInventory] = useState<string[]>([]);
  
  const scrollY = useRef(new Animated.Value(0)).current;

  const stars = useMemo(() => {
    return Array.from({ length: isMobile ? 40 : 60 }).map((_, i) => ({
      id: i,
      size: Math.random() * 3 + 1,
      top: Math.random() * 100 + '%',
      left: Math.random() * 100 + '%',
      opacity: Math.random() * 0.7 + 0.3,
    }));
  }, []);

  const handleChoice = (choice: ZodiacChoice) => {
    if (choice.action === 'addWisdom') {
      setWisdom(prev => prev + choice.value);
      setInventory(prev => [...prev, choice.flavor]);
      if (choice.next !== undefined && choice.next < SCENES.length) {
        setCurrentScene(choice.next);
      }
    } else if (choice.action === 'end') {
      setGameState('result');
    }
  };

  const cosmicReading = useMemo(() => {
    const readings = [
      { min: 0, max: 30, title: '🌙 Dreamer', desc: 'You are awakening to your cosmic potential.' },
      { min: 31, max: 50, title: '⭐ Seeker', desc: 'You are actively pursuing spiritual growth.' },
      { min: 51, max: 70, title: '✨ Aligned', desc: 'You have found harmony with your cosmic nature.' },
      { min: 71, max: 200, title: '🌟 Ascended', desc: 'You embody cosmic consciousness.' }
    ];
    return readings.find(r => wisdom >= r.min && wisdom <= r.max) || readings[0];
  }, [wisdom]);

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
        <View style={[styles.glowSphere, { top: '15%', left: '-10%' }]} />
        <View style={[styles.glowSphere, { bottom: '5%', right: '-10%', backgroundColor: 'rgba(124, 58, 237, 0.1)' }]} />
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
            <Text style={styles.headerTitle}>Zodiac Quest</Text>
            <Text style={styles.headerSubtitle}>A cosmic narrative adventure</Text>
          </View>

          {gameState === 'intro' && (
            <View style={styles.card}>
              <Text style={styles.sceneTitle}>🌌 Your Journey Begins</Text>
              <Text style={styles.description}>
                Step into a mystical realm where the zodiac wheel guides your destiny.
              </Text>
              <TouchableOpacity style={styles.primaryButton} onPress={() => setGameState('playing')}>
                <LinearGradient colors={['#a855f7', '#3b82f6']} start={{x:0,y:0}} end={{x:1,y:0}} style={styles.btnGradient}>
                  <Text style={styles.buttonText}>Begin Your Quest</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {gameState === 'playing' && (
            <View style={styles.gameContent}>
              <View style={styles.progressContainer}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressLabel}>COSMIC WISDOM</Text>
                  <Text style={styles.progressValue}>{wisdom}</Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${Math.min((wisdom / 70) * 100, 100)}%` }]} />
                </View>
              </View>

              <View style={styles.sceneCard}>
                <Text style={styles.sceneTitle}>{SCENES[currentScene].title}</Text>
                <Text style={styles.description}>{SCENES[currentScene].description}</Text>
                {inventory.length > 0 && (
                  <View style={styles.inventoryBox}>
                    <View style={styles.tagContainer}>
                      {inventory.map((item, i) => (
                        <View key={i} style={styles.tag}><Text style={styles.tagText}>✦ {item}</Text></View>
                      ))}
                    </View>
                  </View>
                )}
              </View>

              {SCENES[currentScene].choices.map((choice, idx) => (
                <TouchableOpacity key={idx} style={styles.choiceButton} onPress={() => handleChoice(choice)}>
                  <View style={styles.choiceMain}>
                    <Text style={styles.choiceText}>{choice.text}</Text>
                    <ChevronRight color="#a855f7" size={18} />
                  </View>
                  {'flavor' in choice && <Text style={styles.choiceFlavor}>+{choice.value} Wisdom • {choice.flavor}</Text>}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {gameState === 'result' && (
            <View style={styles.resultCard}>
              <Text style={styles.resultEmoji}>{cosmicReading.title.split(' ')[0]}</Text>
              <Text style={styles.resultTitle}>{cosmicReading.title}</Text>
              <Text style={styles.resultDesc}>{cosmicReading.desc}</Text>
              <View style={styles.finalScore}>
                <Text style={styles.finalScoreValue}>{wisdom}</Text>
                <Text style={styles.finalScoreLabel}>WISDOM ACCUMULATED</Text>
              </View>
              <TouchableOpacity style={styles.resetButton} onPress={() => {
                setWisdom(0);
                setInventory([]);
                setCurrentScene(0);
                setGameState('intro');
              }}>
                <LinearGradient colors={['#a855f7', '#3b82f6']} style={styles.btnGradient}>
                  <RotateCcw color="white" size={20} />
                  <Text style={styles.buttonText}>Restart Journey</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}
        </Animated.ScrollView>
      </PageWrapper>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#050505' },
  star: { position: 'absolute', backgroundColor: '#FFFFFF', borderRadius: 10 },
  glowSphere: {
    position: 'absolute',
    width: isMobile ? 200 : 300,
    height: isMobile ? 200 : 300,
    borderRadius: 150,
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    ...Platform.select({ 
        web: { filter: 'blur(80px)' }, 
        ios: { shadowColor: '#a855f7', shadowOpacity: 0.5, shadowRadius: 100 } 
    }),
  },
  scrollContent: { 
    paddingHorizontal: isMobile ? 20 : '15%', 
    paddingTop: Platform.OS === 'ios' ? 130 : 110, 
    paddingBottom: 80 
  },
  header: { alignItems: 'center', marginBottom: isMobile ? 30 : 40 },
  headerTitle: { fontSize: isMobile ? 32 : 48, fontWeight: 'bold', color: '#fff', letterSpacing: -1 },
  headerSubtitle: { color: 'rgba(255,255,255,0.4)', fontSize: isMobile ? 14 : 16, marginTop: 4, textAlign: 'center' },
  
  gameContent: { width: '100%', maxWidth: 800, alignSelf: 'center' },
  
  card: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: isMobile ? 20 : 30, borderWidth: 1, borderColor: 'rgba(168, 85, 247, 0.2)' },
  sceneCard: { backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 24, padding: isMobile ? 20 : 25, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  sceneTitle: { fontSize: isMobile ? 22 : 28, fontWeight: 'bold', color: '#a855f7', marginBottom: 12 },
  description: { fontSize: isMobile ? 16 : 18, color: 'rgba(255,255,255,0.7)', lineHeight: isMobile ? 22 : 26, marginBottom: 20 },
  
  progressContainer: { backgroundColor: 'rgba(255,255,255,0.03)', padding: 15, borderRadius: 20, marginBottom: 20 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { color: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: '900' },
  progressValue: { color: '#a855f7', fontWeight: 'bold' },
  progressBarBg: { height: 4, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 2 },
  progressBarFill: { height: '100%', backgroundColor: '#a855f7', borderRadius: 2 },
  
  inventoryBox: { marginTop: 10 },
  tagContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: 'rgba(168, 85, 247, 0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  tagText: { color: '#c084fc', fontSize: 11 },
  
  choiceButton: { backgroundColor: '#0a0a0a', padding: 18, borderRadius: 20, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  choiceMain: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  choiceText: { color: '#fff', fontSize: 15, fontWeight: '600', flex: 1 },
  choiceFlavor: { color: 'rgba(255,255,255,0.3)', fontSize: 11, marginTop: 4 },
  
  primaryButton: { borderRadius: 15, overflow: 'hidden' },
  btnGradient: { padding: 18, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 },
  buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  
  resultCard: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.02)', padding: isMobile ? 25 : 40, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(168, 85, 247, 0.1)' },
  resultEmoji: { fontSize: isMobile ? 40 : 60, marginBottom: 10 },
  resultTitle: { fontSize: isMobile ? 26 : 32, fontWeight: 'bold', color: '#fff' },
  resultDesc: { fontSize: 15, color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginVertical: 20 },
  finalScore: { alignItems: 'center', marginBottom: 30 },
  finalScoreValue: { fontSize: isMobile ? 40 : 50, fontWeight: '900', color: '#a855f7' },
  finalScoreLabel: { color: 'rgba(255,255,255,0.2)', fontSize: 10, fontWeight: 'bold' },
  resetButton: { borderRadius: 15, overflow: 'hidden', width: '100%' },
});

export default ZodiacQuest;