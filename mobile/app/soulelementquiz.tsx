import React, { useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
  Dimensions,
  StatusBar,
} from 'react-native';
import { Stack } from 'expo-router';
import { ChevronRight, RotateCcw } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

// --- TYPES & INTERFACES ---
type ElementKey = 'earth' | 'water' | 'fire' | 'air';

interface Answer {
  text: string;
  element: ElementKey;
  value?: number;
}

interface Question {
  question: string;
  answers: Answer[];
}

const SoulElementQuiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scores, setScores] = useState<Record<ElementKey, number>>({
    earth: 0, water: 0, fire: 0, air: 0
  });
  const [showResults, setShowResults] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  const stars = useMemo(() => {
    return Array.from({ length: isMobile ? 30 : 50 }).map((_, i) => ({
      id: i,
      size: Math.random() * 2 + 1,
      top: Math.random() * 100 + '%',
      left: Math.random() * 100 + '%',
      opacity: Math.random() * 0.5 + 0.2,
    }));
  }, []);

  const handleAnswer = (element: ElementKey) => {
    setScores(prev => ({ ...prev, [element]: prev[element] + 1 }));

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResults(true);
    }
  };

  const getPrimaryElement = (): ElementKey => {
    const keys = Object.keys(scores) as ElementKey[];
    return keys.reduce((a, b) => (scores[a] > scores[b] ? a : b));
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScores({ earth: 0, water: 0, fire: 0, air: 0 });
    setShowResults(false);
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <View style={styles.mainContainer}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />
      <Navbar scrollY={scrollY} />

      <PageWrapper>
        <Animated.ScrollView 
            contentContainerStyle={styles.scrollContent}
            onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                { useNativeDriver: true }
              )}
            scrollEventThrottle={16}
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Soul Element</Text>
            <Text style={styles.headerSubtitle}>Discover your primordial essence</Text>
          </View>

          {!showResults ? (
            <View style={styles.quizWrapper}>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
              </View>

              <View style={styles.card}>
                <Text style={styles.questionText}>{questions[currentQuestion].question}</Text>
                <View style={styles.answersList}>
                  {questions[currentQuestion].answers.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.answerButton}
                      onPress={() => handleAnswer(item.element)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.answerLabel}>{item.text}</Text>
                      <ChevronRight size={18} color="#4ade80" />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.resultsWrapper}>
              {(() => {
                const resultKey = getPrimaryElement();
                const result = elements[resultKey];
                return (
                  <>
                    <LinearGradient
                      colors={result.colors as any}
                      style={styles.resultCard}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Text style={styles.resultTitle}>{result.title}</Text>
                      <Text style={styles.resultDescription}>{result.description}</Text>
                      
                      <View style={styles.traitsRow}>
                        {result.traits.map((trait, i) => (
                          <View key={i} style={styles.traitBadge}>
                            <Text style={styles.traitText}>{trait}</Text>
                          </View>
                        ))}
                      </View>

                      <View style={styles.giftBox}>
                        <Text style={styles.giftLabel}>YOUR SACRED GIFT</Text>
                        <Text style={styles.giftText}>{result.gift}</Text>
                      </View>
                    </LinearGradient>

                    <View style={styles.scoreGrid}>
                      {(Object.keys(scores) as ElementKey[]).map((key) => (
                        <View key={key} style={styles.scoreItem}>
                          <Text style={styles.scoreKey}>{key.toUpperCase()}</Text>
                          <Text style={styles.scoreVal}>{scores[key]}</Text>
                        </View>
                      ))}
                    </View>

                    <TouchableOpacity style={styles.resetButton} onPress={resetQuiz} activeOpacity={0.8}>
                      <RotateCcw size={20} color="white" />
                      <Text style={styles.resetButtonText}>Begin Again</Text>
                    </TouchableOpacity>
                  </>
                );
              })()}
            </View>
          )}
        </Animated.ScrollView>
      </PageWrapper>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#050505' },
  scrollContent: { 
    paddingHorizontal: isMobile ? 20 : '25%', 
    paddingTop: Platform.OS === 'ios' ? 140 : 110, 
    paddingBottom: 80 
  },
  header: { alignItems: 'center', marginBottom: isMobile ? 30 : 40 },
  headerTitle: { color: 'white', fontSize: isMobile ? 32 : 42, fontWeight: 'bold', letterSpacing: -1, textAlign: 'center' },
  headerSubtitle: { color: 'rgba(255,255,255,0.4)', fontSize: isMobile ? 14 : 16, marginTop: 4, textAlign: 'center' },
  
  quizWrapper: { width: '100%' },
  progressBarBg: { height: 4, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 2, marginBottom: 25 },
  progressBarFill: { height: '100%', backgroundColor: '#4ade80', borderRadius: 2 },
  
  card: { 
    backgroundColor: 'rgba(255,255,255,0.02)', 
    borderRadius: 24, 
    padding: isMobile ? 24 : 32, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.08)' 
  },
  questionText: { color: 'white', fontSize: isMobile ? 20 : 24, fontWeight: 'bold', marginBottom: isMobile ? 20 : 30, lineHeight: isMobile ? 28 : 32 },
  answersList: { gap: 12 },
  answerButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    padding: isMobile ? 16 : 20, 
    backgroundColor: '#0a0a0a', 
    borderRadius: 16, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.1)' 
  },
  answerLabel: { color: 'white', fontSize: isMobile ? 14 : 16, fontWeight: '500', flex: 1, marginRight: 8 },
  
  resultsWrapper: { width: '100%', gap: 16 },
  resultCard: { borderRadius: 32, padding: isMobile ? 24 : 40, alignItems: 'center' },
  resultTitle: { color: 'white', fontSize: isMobile ? 28 : 36, fontWeight: '800', marginBottom: 12 },
  resultDescription: { color: 'white', fontSize: isMobile ? 15 : 17, textAlign: 'center', lineHeight: isMobile ? 22 : 24, opacity: 0.9, marginBottom: 20 },
  traitsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 20 },
  traitBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  traitText: { color: 'white', fontSize: 11, fontWeight: 'bold' },
  giftBox: { backgroundColor: 'rgba(0,0,0,0.3)', width: '100%', padding: isMobile ? 20 : 25, borderRadius: 24, alignItems: 'center' },
  giftLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: 'bold', letterSpacing: 2 },
  giftText: { color: 'white', fontSize: isMobile ? 18 : 22, fontWeight: 'bold', marginTop: 8, textAlign: 'center' },
  
  scoreGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scoreItem: { 
    flex: 1, 
    minWidth: '45%', 
    backgroundColor: 'rgba(255,255,255,0.03)', 
    padding: isMobile ? 15 : 20, 
    borderRadius: 20, 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)' 
  },
  scoreKey: { color: 'rgba(255,255,255,0.3)', fontSize: 9, fontWeight: 'bold' },
  scoreVal: { color: '#4ade80', fontSize: isMobile ? 22 : 26, fontWeight: 'bold', marginTop: 5 },
  
  resetButton: { 
    backgroundColor: '#059669', 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    padding: isMobile ? 16 : 20, 
    borderRadius: 20, 
    gap: 12, 
    marginTop: 10 
  },
  resetButtonText: { color: 'white', fontSize: isMobile ? 16 : 18, fontWeight: 'bold' },
});

// --- CONTENT DATA (Remains the same) ---
const questions: Question[] = [
  {
    question: 'In your natural state, you are most:',
    answers: [
      { text: 'Grounded and stable', element: 'earth' },
      { text: 'Flowing and adaptable', element: 'water' },
      { text: 'Passionate and energetic', element: 'fire' },
      { text: 'Free-thinking and curious', element: 'air' }
    ]
  },
  {
    question: 'When facing change, you:',
    answers: [
      { text: 'Create a solid plan', element: 'earth' },
      { text: 'Go with the flow', element: 'water' },
      { text: 'Dive in headfirst', element: 'fire' },
      { text: 'Analyze all possibilities', element: 'air' }
    ]
  },
  {
    question: 'Your energy is best described as:',
    answers: [
      { text: 'Steady and reliable', element: 'earth' },
      { text: 'Emotional and intuitive', element: 'water' },
      { text: 'Bright and dynamic', element: 'fire' },
      { text: 'Quick and innovative', element: 'air' }
    ]
  },
  {
    question: 'You feel most alive when:',
    answers: [
      { text: 'Building something real', element: 'earth' },
      { text: 'Connecting emotionally', element: 'water' },
      { text: 'Taking on new challenges', element: 'fire' },
      { text: 'Exploring new ideas', element: 'air' }
    ]
  },
  {
    question: 'Your biggest strength is:',
    answers: [
      { text: 'Dependability', element: 'earth' },
      { text: 'Empathy', element: 'water' },
      { text: 'Courage', element: 'fire' },
      { text: 'Clarity', element: 'air' }
    ]
  },
  {
    question: 'In relationships, you:',
    answers: [
      { text: 'Provide stability and support', element: 'earth' },
      { text: 'Feel and mirror emotions', element: 'water' },
      { text: 'Inspire and motivate', element: 'fire' },
      { text: 'Communicate and connect intellectually', element: 'air' }
    ]
  },
  {
    question: 'Your ideal environment is:',
    answers: [
      { text: 'Organized and comfortable', element: 'earth' },
      { text: 'Harmonious and peaceful', element: 'water' },
      { text: 'Active and stimulating', element: 'fire' },
      { text: 'Open and spacious', element: 'air' }
    ]
  },
  {
    question: 'What matters most in life:',
    answers: [
      { text: 'Security and accomplishment', element: 'earth' },
      { text: 'Connection and healing', element: 'water' },
      { text: 'Impact and transformation', element: 'fire' },
      { text: 'Truth and understanding', element: 'air' }
    ]
  }
];

const elements = {
  earth: {
    title: '🌍 Earth Element',
    colors: ['#78350f', '#064e3b'] as const,
    description: 'You are grounded, practical, and reliable. Your soul resonates with stability and tangible results. You build lasting foundations.',
    traits: ['Grounded', 'Practical', 'Stable', 'Nurturing', 'Dependable'],
    gift: 'Creating secure foundations'
  },
  water: {
    title: '💧 Water Element',
    colors: ['#1e40af', '#0f766e'] as const,
    description: 'You are intuitive, compassionate, and deeply feeling. Your soul flows with emotional wisdom and healing power.',
    traits: ['Intuitive', 'Empathetic', 'Healing', 'Adaptable', 'Reflective'],
    gift: 'Emotional intelligence'
  },
  fire: {
    title: '🔥 Fire Element',
    colors: ['#991b1b', '#9a3412'] as const,
    description: 'You are passionate, courageous, and transformative. Your soul burns with purpose and creative power.',
    traits: ['Passionate', 'Courageous', 'Dynamic', 'Creative', 'Inspiring'],
    gift: 'Catalyzing transformation'
  },
  air: {
    title: '💨 Air Element',
    colors: ['#075985', '#5b21b6'] as const,
    description: 'You are intellectual, curious, and communicative. Your soul soars through ideas and new perspectives.',
    traits: ['Visionary', 'Curious', 'Analytical', 'Communicative', 'Logical'],
    gift: 'Bringing clarity'
  }
};

export default SoulElementQuiz;