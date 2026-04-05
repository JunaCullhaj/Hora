import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  StatusBar,
  Platform,
} from 'react-native';
import { Stack } from 'expo-router';
import { ChevronRight, RotateCcw } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

type MoonArchetype = 'emotional' | 'intuitive' | 'nurturing' | 'protective';

const MoonEnergyQuiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scores, setScores] = useState({ emotional: 0, intuitive: 0, nurturing: 0, protective: 0 });
  const [showResults, setShowResults] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  // --- BACKGROUND DECORATION ---
  const stars = useMemo(() => {
    return Array.from({ length: isMobile ? 30 : 60 }).map((_, i) => ({
      id: i,
      size: Math.random() * (isMobile ? 2 : 3) + 1,
      top: Math.random() * 100 + '%',
      left: Math.random() * 100 + '%',
      opacity: Math.random() * 0.7 + 0.3,
    }));
  }, []);

  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: (currentQuestion / QUESTIONS.length) * 100,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [currentQuestion]);

  const handleAnswer = (archetype: string) => {
    setScores(prevScores => ({
      ...prevScores,
      [archetype as MoonArchetype]: prevScores[archetype as MoonArchetype] + 1
    }));

    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  const getMoonArchetype = (): MoonArchetype => {
    return (Object.keys(scores) as MoonArchetype[]).reduce((a, b) =>
      scores[a] > scores[b] ? a : b
    );
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScores({ emotional: 0, intuitive: 0, nurturing: 0, protective: 0 });
    setShowResults(false);
  };

  const renderQuiz = () => (
    <View style={styles.quizContainer}>
      <View style={styles.progressWrapper}>
        <View style={styles.progressLabels}>
          <Text style={styles.progressText}>Question {currentQuestion + 1}/{QUESTIONS.length}</Text>
          <Text style={styles.progressText}>
            {Math.round((currentQuestion / QUESTIONS.length) * 100)}%
          </Text>
        </View>
        <View style={styles.progressBarBg}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%']
                })
              }
            ]}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.questionTitle}>{QUESTIONS[currentQuestion].question}</Text>
        <View style={styles.answerList}>
          {QUESTIONS[currentQuestion].answers.map((answer, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => handleAnswer(answer.archetype)}
              style={styles.answerButton}
              activeOpacity={0.7}
            >
              <Text style={styles.answerText}>{answer.text}</Text>
              <ChevronRight size={isMobile ? 18 : 20} color="#a855f7" />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderResults = () => {
    const archetypeKey = getMoonArchetype();
    const result = ARCHETYPES[archetypeKey];

    return (
      <View style={styles.resultsContainer}>
        <View style={[styles.resultHero, { borderColor: result.borderColor }]}>
          <Text style={styles.resultEmoji}>{result.title.split(' ')[0]}</Text>
          <Text style={styles.resultTitle}>{result.title}</Text>
          <Text style={styles.resultDescription}>{result.description}</Text>
        </View>

        <View style={styles.scoreGrid}>
          {(Object.entries(scores) as [MoonArchetype, number][]).map(([key, score]) => (
            <View key={key} style={styles.scoreItem}>
              <Text style={styles.scoreLabel}>
                {ARCHETYPES[key].title.split(' ')[1]}
              </Text>
              <Text style={styles.scoreValue}>{score}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity onPress={resetQuiz} style={styles.resetButton} activeOpacity={0.8}>
          <LinearGradient
            colors={['#a855f7', '#3b82f6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.btnGradient}
          >
            <RotateCcw size={20} color="white" />
            <Text style={styles.resetButtonText}>Retake Quiz</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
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
        <View style={[styles.glowSphere, { top: '10%', right: '-20%', backgroundColor: 'rgba(168, 85, 247, 0.08)' }]} />
        <View style={[styles.glowSphere, { bottom: '10%', left: '-20%', backgroundColor: 'rgba(59, 130, 246, 0.08)' }]} />
      </View>

      <PageWrapper>
        <Animated.ScrollView
          contentContainerStyle={styles.scrollContainer}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Moon Energy</Text>
            <Text style={styles.headerSubtitle}>Discover your lunar archetype</Text>
          </View>

          {!showResults ? renderQuiz() : renderResults()}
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
    width: isMobile ? 250 : 400,
    height: isMobile ? 250 : 400,
    borderRadius: 200,
    ...Platform.select({
      web: { filter: 'blur(80px)' },
      ios: { shadowColor: '#a855f7', shadowOpacity: 0.3, shadowRadius: 80 }
    }),
  },
  scrollContainer: {
    paddingHorizontal: isMobile ? 20 : '25%', // Significant change for responsiveness
    paddingTop: Platform.OS === 'ios' ? 140 : 110,
    paddingBottom: 80
  },
  header: { alignItems: 'center', marginBottom: isMobile ? 30 : 40 },
  headerTitle: { fontSize: isMobile ? 32 : 42, fontWeight: 'bold', color: 'white', letterSpacing: -1 },
  headerSubtitle: { fontSize: isMobile ? 14 : 16, color: 'rgba(255,255,255,0.4)', marginTop: 4 },

  quizContainer: { width: '100%' },
  progressWrapper: { marginBottom: 30 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressText: { color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 'bold' },
  progressBarBg: { height: 4, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 2 },
  progressBarFill: { height: '100%', backgroundColor: '#a855f7' },

  card: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 24,
    padding: isMobile ? 24 : 32,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.2)',
  },
  questionTitle: { fontSize: isMobile ? 20 : 24, fontWeight: 'bold', color: 'white', marginBottom: isMobile ? 20 : 30, lineHeight: isMobile ? 28 : 32 },
  answerList: { gap: 12 },
  answerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0a0a0a',
    padding: isMobile ? 16 : 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  answerText: { color: 'white', fontSize: isMobile ? 14 : 16, fontWeight: '500', flex: 1, marginRight: 10 },

  resultsContainer: { gap: 20 },
  resultHero: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 30,
    padding: isMobile ? 25 : 40,
    alignItems: 'center',
    borderWidth: 1,
  },
  resultEmoji: { fontSize: isMobile ? 50 : 72, marginBottom: isMobile ? 10 : 20 },
  resultTitle: { fontSize: isMobile ? 24 : 32, fontWeight: 'bold', color: 'white', marginBottom: 12 },
  resultDescription: { fontSize: isMobile ? 15 : 17, color: 'rgba(255,255,255,0.6)', textAlign: 'center', lineHeight: 24 },

  scoreGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  scoreItem: {
    flex: 1,
    minWidth: isMobile ? '45%' : '22%',
    backgroundColor: 'rgba(255,255,255,0.03)',
    padding: isMobile ? 15 : 20,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  scoreLabel: { fontSize: 8, color: 'rgba(255,255,255,0.3)', fontWeight: '900', letterSpacing: 1.2, marginBottom: 8 },
  scoreValue: { fontSize: isMobile ? 24 : 32, fontWeight: '900', color: '#a855f7' },

  resetButton: { borderRadius: 16, overflow: 'hidden', marginTop: 10 },
  btnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: isMobile ? 16 : 20,
    gap: 10,
  },
  resetButtonText: { color: 'white', fontSize: isMobile ? 16 : 18, fontWeight: 'bold' },
});

// --- DATA remains unchanged ---
const ARCHETYPES = {
  emotional: {
    title: '🌊 Emotional Moon',
    borderColor: 'rgba(59, 130, 246, 0.4)',
    description: 'Your moon craves authentic emotional connection. You are a feeling entity with deep wells of sensitivity.'
  },
  intuitive: {
    title: '🔮 Intuitive Moon',
    borderColor: 'rgba(217, 70, 239, 0.4)',
    description: 'Your moon speaks in whispers. You are naturally psychic with strong gut instincts.'
  },
  nurturing: {
    title: '🌸 Nurturing Moon',
    borderColor: 'rgba(16, 185, 129, 0.4)',
    description: 'Your moon finds purpose in caring. You are the nurturer, the healer, the safe space.'
  },
  protective: {
    title: '🛡️ Protective Moon',
    borderColor: 'rgba(239, 68, 68, 0.4)',
    description: 'Your moon is a guardian. You fiercely protect those you love and stand firm against threats.'
  }
};

const QUESTIONS = [
  {
    question: 'When faced with conflict, you typically:',
    answers: [
      { text: 'Feel deeply and need time to process', archetype: 'emotional' },
      { text: 'Trust your gut instinct immediately', archetype: 'intuitive' },
      { text: 'Focus on comfort and harmony', archetype: 'nurturing' },
      { text: 'Become defensive of those you care for', archetype: 'protective' }
    ]
  },
  {
    question: 'Your ideal evening involves:',
    answers: [
      { text: 'Deep conversations about feelings', archetype: 'emotional' },
      { text: 'Following intuitive adventures', archetype: 'intuitive' },
      { text: 'Cozy time with loved ones', archetype: 'nurturing' },
      { text: 'Protecting boundaries and solitude', archetype: 'protective' }
    ]
  },
  {
    question: 'In relationships, you are known for:',
    answers: [
      { text: 'Experiencing intense emotions', archetype: 'emotional' },
      { text: 'Reading people\'s unspoken needs', archetype: 'intuitive' },
      { text: 'Offering support and care', archetype: 'nurturing' },
      { text: 'Being fiercely loyal and defensive', archetype: 'protective' }
    ]
  },
  {
    question: 'When stressed, you typically:',
    answers: [
      { text: 'Feel overwhelmed with emotions', archetype: 'emotional' },
      { text: 'Sense what you need to do', archetype: 'intuitive' },
      { text: 'Reach out to comfort others', archetype: 'nurturing' },
      { text: 'Withdraw to protect yourself', archetype: 'protective' }
    ]
  },
  {
    question: 'What matters most to you:',
    answers: [
      { text: 'Authentic emotional expression', archetype: 'emotional' },
      { text: 'Trusting divine timing', archetype: 'intuitive' },
      { text: 'Creating safe spaces for others', archetype: 'nurturing' },
      { text: 'Keeping loved ones secure', archetype: 'protective' }
    ]
  },
  {
    question: 'Your greatest challenge is:',
    answers: [
      { text: 'Managing emotional floods', archetype: 'emotional' },
      { text: 'Doubting your intuition', archetype: 'intuitive' },
      { text: 'Setting healthy boundaries', archetype: 'nurturing' },
      { text: 'Trusting others\' intentions', archetype: 'protective' }
    ]
  },
  {
    question: 'You feel most fulfilled when:',
    answers: [
      { text: 'Your feelings are validated', archetype: 'emotional' },
      { text: 'You follow your inner knowing', archetype: 'intuitive' },
      { text: 'You help someone feel better', archetype: 'nurturing' },
      { text: 'Your tribe feels protected', archetype: 'protective' }
    ]
  },
  {
    question: 'Your ideal friend is someone who:',
    answers: [
      { text: 'Understands your feelings deeply', archetype: 'emotional' },
      { text: 'Gets your unspoken signals', archetype: 'intuitive' },
      { text: 'Shares nurturing energy', archetype: 'nurturing' },
      { text: 'Has your back no matter what', archetype: 'protective' }
    ]
  },
  {
    question: 'In groups, you are the one who:',
    answers: [
      { text: 'Feels everyone\'s emotional energy', archetype: 'emotional' },
      { text: 'Knows what\'s unsaid', archetype: 'intuitive' },
      { text: 'Makes sure everyone feels included', archetype: 'nurturing' },
      { text: 'Watches out for group safety', archetype: 'protective' }
    ]
  },
  {
    question: 'Your superpower is:',
    answers: [
      { text: 'Deep emotional wisdom', archetype: 'emotional' },
      { text: 'Psychic sensitivity', archetype: 'intuitive' },
      { text: 'Unconditional compassion', archetype: 'nurturing' },
      { text: 'Fierce protectiveness', archetype: 'protective' }
    ]
  }
];

export default MoonEnergyQuiz;