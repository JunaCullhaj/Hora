import React, { useState, useRef, useMemo, useEffect } from 'react';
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
const isMobile = width < 768; // Standard breakpoint for tablet/mobile

const PastLifeCareerQuiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({
    artist: 0,
    healer: 0,
    warrior: 0,
    scholar: 0,
    mystic: 0,
    diplomat: 0
  });
  const [showResults, setShowResults] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  // --- COSMIC BACKGROUND DECORATION ---
  const stars = useMemo(() => {
    // Reduce star count on mobile for better performance
    const count = isMobile ? 35 : 60;
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      size: Math.random() * 3 + 1,
      top: Math.random() * 100 + '%',
      left: Math.random() * 100 + '%',
      opacity: Math.random() * 0.7 + 0.3,
    }));
  }, []);

  const progressAnim = useRef(new Animated.Value(0)).current;

  const handleAnswer = (career: string) => {
    const newScores = { ...scores, [career]: scores[career] + 1 };
    setScores(newScores);

    if (currentQuestion < questions.length - 1) {
      const nextQuestion = currentQuestion + 1;
      setCurrentQuestion(nextQuestion);
      
      Animated.timing(progressAnim, {
        toValue: (nextQuestion / questions.length) * 100,
        duration: 400,
        useNativeDriver: false,
      }).start();
    } else {
      setShowResults(true);
    }
  };

  const getPastLifeCareer = () => {
    return Object.keys(scores).reduce((a, b) => (scores[a] > scores[b] ? a : b));
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScores({ artist: 0, healer: 0, warrior: 0, scholar: 0, mystic: 0, diplomat: 0 });
    setShowResults(false);
    progressAnim.setValue(0);
  };

  const renderQuiz = () => (
    <View style={styles.quizContainer}>
      <View style={styles.progressWrapper}>
        <View style={styles.progressTextRow}>
          <Text style={styles.progressLabel}>Question {currentQuestion + 1}/{questions.length}</Text>
          <Text style={styles.progressLabel}>{Math.round((currentQuestion / questions.length) * 100)}%</Text>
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

      <View style={styles.questionCard}>
        <Text style={styles.questionText}>{questions[currentQuestion].question}</Text>
        <View style={styles.answerList}>
          {questions[currentQuestion].answers.map((answer, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => handleAnswer(answer.career)}
              style={styles.answerButton}
              activeOpacity={0.7}
            >
              <Text style={styles.answerButtonText}>{answer.text}</Text>
              <ChevronRight size={isMobile ? 18 : 20} color="#a855f7" />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderResults = () => {
    const careerKey = getPastLifeCareer();
    const result = careers[careerKey as keyof typeof careers];

    return (
      <View style={styles.resultsContainer}>
        <View style={[styles.resultHero, { borderColor: result.border }]}>
          <Text style={styles.resultEmoji}>{result.title.split(' ')[0]}</Text>
          <Text style={styles.resultTitle}>{result.title}</Text>
          <Text style={styles.resultDescription}>{result.description}</Text>
          
          {/* Replaced <div> with <View> for Native compatibility */}
          <View style={styles.giftGrid}>
            {result.gifts.map((gift, idx) => (
              <View key={idx} style={styles.giftBadge}>
                <Text style={styles.giftText}>{gift}</Text>
              </View>
            ))}
          </View>

          <View style={styles.messageBox}>
            <Text style={styles.messageText}>{result.message}</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          {Object.entries(scores).map(([key, score]) => (
            <View key={key} style={styles.statItem}>
              <Text style={styles.statLabel}>{key}</Text>
              <Text style={styles.statValue}>{score}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.resetButton} onPress={resetQuiz} activeOpacity={0.8}>
            <LinearGradient
                colors={['#a855f7', '#3b82f6']}
                start={{x:0, y:0}}
                end={{x:1, y:0}}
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
        <View style={[styles.glowSphere, { top: '10%', left: '-10%', backgroundColor: 'rgba(168, 85, 247, 0.1)' }]} />
        <View style={[styles.glowSphere, { bottom: '5%', right: '-10%', backgroundColor: 'rgba(59, 130, 246, 0.08)' }]} />
      </View>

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
            <Text style={styles.headerTitle}>Past Life Career</Text>
            <Text style={styles.headerSubtitle}>Discover your soul's ancient calling</Text>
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
  scrollContent: { 
    // Responsive horizontal padding
    paddingHorizontal: isMobile ? 20 : '25%', 
    paddingTop: Platform.OS === 'ios' ? 140 : 110, 
    paddingBottom: 80 
  },
  header: { alignItems: 'center', marginBottom: isMobile ? 30 : 40 },
  headerTitle: { fontSize: isMobile ? 32 : 42, fontWeight: 'bold', color: 'white', letterSpacing: -1, textAlign: 'center' },
  headerSubtitle: { fontSize: isMobile ? 14 : 16, color: 'rgba(255,255,255,0.4)', marginTop: 4, textAlign: 'center' },
  
  quizContainer: { width: '100%' },
  progressWrapper: { marginBottom: 30 },
  progressTextRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressLabel: { color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 'bold' },
  progressBarBg: { height: 4, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 2 },
  progressBarFill: { height: '100%', backgroundColor: '#a855f7' },
  
  questionCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 24,
    padding: isMobile ? 24 : 32,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.2)',
  },
  questionText: { fontSize: isMobile ? 20 : 24, fontWeight: 'bold', color: 'white', marginBottom: isMobile ? 20 : 30, lineHeight: isMobile ? 28 : 32 },
  answerList: { gap: 12 },
  answerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
    padding: isMobile ? 16 : 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  answerButtonText: { color: 'white', fontSize: isMobile ? 14 : 16, fontWeight: '500', flex: 1, marginRight: 10 },

  resultsContainer: { width: '100%' },
  resultHero: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 30,
    padding: isMobile ? 24 : 40,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 20,
  },
  resultEmoji: { fontSize: isMobile ? 56 : 72, marginBottom: 15 },
  resultTitle: { fontSize: isMobile ? 28 : 32, fontWeight: 'bold', color: 'white', marginBottom: 12, textAlign: 'center' },
  resultDescription: { fontSize: isMobile ? 15 : 17, color: 'rgba(255,255,255,0.6)', textAlign: 'center', lineHeight: 24, marginBottom: 20 },
  
  giftGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 25 },
  giftBadge: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  giftText: { color: 'white', fontSize: 11, fontWeight: '600' },
  
  messageBox: { backgroundColor: 'rgba(168, 85, 247, 0.1)', padding: 18, borderRadius: 16, width: '100%' },
  messageText: { color: '#fde047', fontSize: isMobile ? 14 : 16, fontWeight: 'bold', fontStyle: 'italic', textAlign: 'center' },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 30 },
  statItem: { 
      flex: 1, 
      minWidth: isMobile ? '30%' : '30%', 
      backgroundColor: 'rgba(255,255,255,0.03)', 
      padding: isMobile ? 12 : 15, 
      borderRadius: 15, 
      alignItems: 'center', 
      borderWidth: 1, 
      borderColor: 'rgba(255,255,255,0.05)' 
    },
  statLabel: { color: 'rgba(255,255,255,0.3)', fontSize: 8, textTransform: 'uppercase', fontWeight: '900', marginBottom: 4 },
  statValue: { color: '#a855f7', fontSize: isMobile ? 20 : 24, fontWeight: '900' },

  resetButton: { borderRadius: 16, overflow: 'hidden' },
  btnGradient: {
    flexDirection: 'row',
    padding: isMobile ? 16 : 20,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  resetButtonText: { color: 'white', fontSize: isMobile ? 16 : 18, fontWeight: 'bold' },
});

// Content Data
const questions = [
  {
    question: 'What has always fascinated you most:',
    answers: [
      { text: 'Creating beauty and expression', career: 'artist' },
      { text: 'Helping and healing others', career: 'healer' },
      { text: 'Standing up for what\'s right', career: 'warrior' },
      { text: 'Understanding how things work', career: 'scholar' },
      { text: 'Mysteries and hidden truths', career: 'mystic' },
      { text: 'Bringing people together', career: 'diplomat' }
    ]
  },
  {
    question: 'Your natural talent is:',
    answers: [
      { text: 'Artistic expression and vision', career: 'artist' },
      { text: 'Intuitive understanding', career: 'healer' },
      { text: 'Leadership and courage', career: 'warrior' },
      { text: 'Research and analysis', career: 'scholar' },
      { text: 'Seeing beyond the veil', career: 'mystic' },
      { text: 'Conflict resolution', career: 'diplomat' }
    ]
  },
  {
    question: 'When you imagine your purpose, it involves:',
    answers: [
      { text: 'Inspiring souls through art', career: 'artist' },
      { text: 'Mending broken hearts', career: 'healer' },
      { text: 'Fighting injustice', career: 'warrior' },
      { text: 'Discovering profound knowledge', career: 'scholar' },
      { text: 'Guiding spiritual seekers', career: 'mystic' },
      { text: 'Building bridges', career: 'diplomat' }
    ]
  },
  {
    question: 'In past lives, you were probably:',
    answers: [
      { text: 'A renowned painter or musician', career: 'artist' },
      { text: 'A medicine woman or priest', career: 'healer' },
      { text: 'A knight or revolutionary', career: 'warrior' },
      { text: 'A philosopher or librarian', career: 'scholar' },
      { text: 'A wise oracle or shaman', career: 'mystic' },
      { text: 'A peace negotiator or sovereign', career: 'diplomat' }
    ]
  },
  {
    question: 'What brings you closest to transcendence:',
    answers: [
      { text: 'Creating or witnessing art', career: 'artist' },
      { text: 'Healing and service', career: 'healer' },
      { text: 'Standing in your power', career: 'warrior' },
      { text: 'Learning and contemplation', career: 'scholar' },
      { text: 'Spiritual practice and ritual', career: 'mystic' },
      { text: 'Union and harmony', career: 'diplomat' }
    ]
  },
  {
    question: 'Your deepest frustration is:',
    answers: [
      { text: 'World not appreciating beauty', career: 'artist' },
      { text: 'People suffering unnecessarily', career: 'healer' },
      { text: 'Injustice going unchallenged', career: 'warrior' },
      { text: 'Ignorance and closed minds', career: 'scholar' },
      { text: 'Spiritual disconnection', career: 'mystic' },
      { text: 'Division and conflict', career: 'diplomat' }
    ]
  },
  {
    question: 'People seek you for:',
    answers: [
      { text: 'Inspiration and beauty', career: 'artist' },
      { text: 'Comfort and guidance', career: 'healer' },
      { text: 'Strength and protection', career: 'warrior' },
      { text: 'Wisdom and answers', career: 'scholar' },
      { text: 'Spiritual awakening', career: 'mystic' },
      { text: 'Mediation and unity', career: 'diplomat' }
    ]
  },
  {
    question: 'Your legacy should be:',
    answers: [
      { text: 'Enduring beauty and art', career: 'artist' },
      { text: 'Countless people healed', career: 'healer' },
      { text: 'Positive change through action', career: 'warrior' },
      { text: 'Revolutionary knowledge', career: 'scholar' },
      { text: 'Spiritual transformation', career: 'mystic' },
      { text: 'Peace and understanding', career: 'diplomat' }
    ]
  },
  {
    question: 'What scares you most:',
    answers: [
      { text: 'Losing your creative spark', career: 'artist' },
      { text: 'Being unable to help', career: 'healer' },
      { text: 'Powerlessness against evil', career: 'warrior' },
      { text: 'Never finding truth', career: 'scholar' },
      { text: 'Spiritual emptiness', career: 'mystic' },
      { text: 'Irreparable conflict', career: 'diplomat' }
    ]
  },
  {
    question: 'The world needs you to be a:',
    answers: [
      { text: 'Creator and visionary', career: 'artist' },
      { text: 'Healer and guide', career: 'healer' },
      { text: 'Champion of justice', career: 'warrior' },
      { text: 'Seeker of truth', career: 'scholar' },
      { text: 'Spiritual messenger', career: 'mystic' },
      { text: 'Builder of peace', career: 'diplomat' }
    ]
  },
  {
    question: 'Your greatest accomplishment would involve:',
    answers: [
      { text: 'Creating timeless beauty', career: 'artist' },
      { text: 'Transforming lives through care', career: 'healer' },
      { text: 'Overcoming great obstacles', career: 'warrior' },
      { text: 'Discovering hidden wisdom', career: 'scholar' },
      { text: 'Awakening mass consciousness', career: 'mystic' },
      { text: 'Uniting opposing forces', career: 'diplomat' }
    ]
  },
  {
    question: 'When serving humanity, you feel:',
    answers: [
      { text: 'Inspired and alive', career: 'artist' },
      { text: 'Compassionate and fulfilled', career: 'healer' },
      { text: 'Powerful and righteous', career: 'warrior' },
      { text: 'Enlightened and clear', career: 'scholar' },
      { text: 'Connected to something greater', career: 'mystic' },
      { text: 'Bringing light to darkness', career: 'diplomat' }
    ]
  }
];

const careers = {
  artist: {
    title: '🎨 The Artist',
    border: 'rgba(236, 72, 153, 0.4)',
    description: 'In your past life, you were a master of beauty and expression. A painter, musician, poet, or visionary who created works that moved souls and transcended time.',
    gifts: ['Vision', 'Creativity', 'Expression', 'Inspiration', 'Beauty'],
    message: 'Your ancient creative spirit still burns. The world awaits your unique vision.'
  },
  healer: {
    title: '💚 The Healer',
    border: 'rgba(16, 185, 129, 0.4)',
    description: 'You were a medicine woman, priest, or counselor dedicating your life to mending broken bodies and souls. Your presence brought healing.',
    gifts: ['Compassion', 'Intuition', 'Wisdom', 'Empathy', 'Transformation'],
    message: 'Your healing hands transcended lifetimes. Your gift is still needed.'
  },
  warrior: {
    title: '⚔️ The Warrior',
    border: 'rgba(239, 68, 68, 0.4)',
    description: 'You were a knight, leader, or champion who stood against darkness. Brave, strategic, and unwavering in your convictions.',
    gifts: ['Courage', 'Leadership', 'Strength', 'Conviction', 'Protection'],
    message: 'Your warrior spirit echoes through time. Awaken to your power.'
  },
  scholar: {
    title: '📚 The Scholar',
    border: 'rgba(59, 130, 246, 0.4)',
    description: 'You were a philosopher, researcher, or sage seeking truth. You uncovered wisdom that changed how humanity understood itself.',
    gifts: ['Wisdom', 'Analysis', 'Knowledge', 'Clarity', 'Understanding'],
    message: 'Your ancient knowledge still whispers through you. Listen.'
  },
  mystic: {
    title: '🔮 The Mystic',
    border: 'rgba(217, 70, 239, 0.4)',
    description: 'You were a mystic, oracle, or spiritual guide. Connected to realms beyond the veil, you channeled divine wisdom.',
    gifts: ['Intuition', 'Spirituality', 'Vision', 'Connection', 'Transcendence'],
    message: 'Your mystical connection remains unbroken. Trust what you see.'
  },
  diplomat: {
    title: '🕊️ The Diplomat',
    border: 'rgba(6, 182, 212, 0.4)',
    description: 'You were a peace negotiator, ambassador, or bridge-builder. You brought opposing forces together and created harmony.',
    gifts: ['Harmony', 'Communication', 'Wisdom', 'Balance', 'Unity'],
    message: 'Your peace-making gift transcends time. The world needs you to unite.'
  }
};

export default PastLifeCareerQuiz;