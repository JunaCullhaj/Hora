import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  ActivityIndicator,
  Platform,
  StatusBar,
  Dimensions
} from 'react-native';
import { Stack } from 'expo-router';
import { Sparkles, Eye, Wand2 } from 'lucide-react-native';

// Components
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';
import { astroAPI } from '../src/services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

const cardImages: { [key: string]: any } = {
  "The Fool": require('../assets/cards/c1.png'),
  "The Magician": require('../assets/cards/c2.png'),
  "The High Priestess": require('../assets/cards/c3.png'),
  "The Empress": require('../assets/cards/c4.png'),
  "The Emperor": require('../assets/cards/c5.png'),
  "The Hierophant": require('../assets/cards/c6.png'),
  "The Lovers": require('../assets/cards/c7.png'),
  "The Chariot": require('../assets/cards/c8.png'),
  "Strength": require('../assets/cards/c9.png'),
  "The Hermit": require('../assets/cards/c10.png'),
  "Wheel of Fortune": require('../assets/cards/c11.png'),
  "Justice": require('../assets/cards/c12.png'),
  "The Hanged Man": require('../assets/cards/c13.png'),
  "Death": require('../assets/cards/c14.png'),
  "Temperance": require('../assets/cards/c15.png'),
  "The Devil": require('../assets/cards/c16.png'),
  "The Tower": require('../assets/cards/c17.png'),
  "The Star": require('../assets/cards/c18.png'),
  "The Moon": require('../assets/cards/c19.png'),
  "The Sun": require('../assets/cards/c20.png'),
  "Judgement": require('../assets/cards/c21.png'),
  "The World": require('../assets/cards/c22.png'),
};

const tarotNames = Object.keys(cardImages);

const Tarot = () => {
  const [drawnCards, setDrawnCards] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [reading, setReading] = useState('');
  const scrollY = useRef(new Animated.Value(0)).current;

  const drawCards = async () => {
    setIsGenerating(true);
    setReading('');
 
    const available = [...tarotNames];
    const selection = [];
    for (let i = 0; i < 3; i++) {
      const idx = Math.floor(Math.random() * available.length);
      selection.push(available.splice(idx, 1)[0]);
    }
    
    setDrawnCards(selection);

    try {
      const response = await astroAPI.post('/api/ai/tarot', { cards: selection });
      style: "concise and punchy"
      setReading(response.reading || response.interpretation);
    } catch (error) {
      setReading("The cosmic frequency was interrupted. Please shuffle again to reconnect.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <View style={styles.mainContainer}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />
      <Navbar scrollY={scrollY} />

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        <PageWrapper>
          <View style={styles.main}>
            
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>DIVINE ALGORITHMS</Text>
              </View>
              <Text style={styles.title}>TAROT <Text style={styles.italic}>INSIGHT</Text></Text>
              <Text style={styles.subtitle}>
                Bridge the gap between ancient wisdom and neural networks. 
                Shuffle the deck to reveal your path.
              </Text>
            </View>

            {/* Draw Button */}
            <TouchableOpacity 
              style={[styles.drawButton, isGenerating && styles.disabledButton]} 
              onPress={drawCards}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Wand2 size={20} color="#fff" />
                  <Text style={styles.buttonText}>SHUFFLE & REVEAL</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Cards Spread - Stacked on Mobile, Row on Web */}
            <View style={styles.cardSpread}>
              {(drawnCards.length > 0 ? drawnCards : ["", "", ""]).map((card, i) => (
                <View key={i} style={styles.cardWrapper}>
                  <View style={styles.cardFrame}>
                    {card ? (
                      <>
                        <Image source={cardImages[card]} style={styles.cardImage} />
                        <View style={styles.cardLabelBox}>
                          <Text style={styles.arcanaText}>MAJOR ARCANA</Text>
                          <Text style={styles.cardNameText} numberOfLines={1}>{card.toUpperCase()}</Text>
                        </View>
                      </>
                    ) : (
                      <View style={styles.placeholderCard}>
                        <Sparkles color="rgba(168, 85, 247, 0.15)" size={40} strokeWidth={1} />
                      </View>
                    )}
                  </View>
                  <Text style={styles.positionText}>
                    {i === 0 ? "PAST" : i === 1 ? "PRESENT" : "FUTURE"}
                  </Text>
                </View>
              ))}
            </View>

            {/* Interpretation Output */}
            {reading || isGenerating ? (
              <View style={styles.readingBox}>
                <View style={styles.readingTitleRow}>
                  <Eye size={20} color="#a855f7" />
                  <Text style={styles.readingTitle}>THE ORACLE'S INTERPRETATION</Text>
                </View>
                
                {isGenerating ? (
                  <Text style={styles.loadingPulse}>Consulting the neural arcana...</Text>
                ) : (
                  <Text style={styles.readingText}>{reading}</Text>
                )}

                <View style={styles.footerBranding}>
                  <Sparkles size={14} color="#a855f7" />
                  <Text style={styles.footerBrandingText}>FOR ENTERTAINMENT PURPOSES ONLY</Text>
                </View>
              </View>
            ) : null}
          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#050505' },
  main: { 
    paddingTop: isMobile ? 100 : 120, 
    paddingHorizontal: isMobile ? 20 : '15%', 
    paddingBottom: 100,
    alignItems: 'center'
  },
  header: { alignItems: 'center', marginBottom: isMobile ? 30 : 50 },
  badge: { 
    borderWidth: 1, 
    borderColor: 'rgba(168, 85, 247, 0.4)', 
    backgroundColor: 'rgba(168, 85, 247, 0.1)', 
    paddingHorizontal: 16, 
    paddingVertical: 6, 
    borderRadius: 30, 
    marginBottom: 24 
  },
  badgeText: { color: '#a855f7', fontSize: 10, letterSpacing: 3, fontWeight: '900' },
  title: { 
    fontSize: isMobile ? 42 : 72, 
    color: '#fff', 
    fontWeight: '900', 
    letterSpacing: isMobile ? -1 : -3, 
    textAlign: 'center' 
  },
  italic: { fontStyle: 'italic', color: '#a855f7', fontWeight: '200' },
  subtitle: { 
    color: '#94a3b8', 
    textAlign: 'center', 
    fontSize: isMobile ? 15 : 18, 
    lineHeight: isMobile ? 24 : 28, 
    marginTop: 15, 
    maxWidth: isMobile ? '100%' : '85%' 
  },
  
  drawButton: {
    backgroundColor: '#a855f7',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 18,
    paddingHorizontal: 35,
    borderRadius: 20,
    marginBottom: isMobile ? 50 : 80,
    shadowColor: '#a855f7',
    shadowOpacity: 0.4,
    shadowRadius: 20
  },
  disabledButton: { opacity: 0.5 },
  buttonText: { fontWeight: '900', fontSize: 14, color: '#fff', letterSpacing: 2 },

  cardSpread: { 
    flexDirection: isMobile ? 'column' : 'row', 
    width: '100%', 
    justifyContent: 'space-between', 
    gap: isMobile ? 40 : 20
  },
  cardWrapper: { 
    flex: 1, 
    alignItems: 'center',
    width: isMobile ? '85%' : 'auto', // Slightly smaller cards on mobile for focus
    alignSelf: 'center'
  },
  cardFrame: {
    width: '100%',
    aspectRatio: 2/3.2,
    backgroundColor: '#0a0a0a',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 15,
  },
  placeholderCard: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.01)' },
  cardImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  cardLabelBox: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: isMobile ? 15 : 20,
    backgroundColor: 'rgba(0,0,0,0.9)',
    borderTopWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)'
  },
  arcanaText: { color: '#a855f7', fontSize: 9, fontWeight: '900', textAlign: 'center', letterSpacing: 2, marginBottom: 4 },
  cardNameText: { color: '#fff', fontSize: 13, fontWeight: '900', textAlign: 'center', letterSpacing: 1 },
  positionText: { marginTop: 15, color: '#a855f7', fontSize: 12, fontWeight: '900', letterSpacing: 4 },

  readingBox: {
    marginTop: isMobile ? 50 : 80,
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: isMobile ? 30 : 40,
    padding: isMobile ? 25 : 45,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  readingTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 20 },
  readingTitle: { color: '#fff', fontWeight: '900', fontSize: 14, letterSpacing: 2 },
  readingText: { 
    color: '#94a3b8', 
    fontSize: isMobile ? 17 : 20, 
    lineHeight: isMobile ? 28 : 34, 
    fontWeight: '300' 
  },
  loadingPulse: { color: '#a855f7', fontSize: 16, fontStyle: 'italic', fontWeight: '500' },
  footerBranding: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 30, opacity: 0.4 },
  footerBrandingText: { color: '#a855f7', fontSize: 10, fontWeight: '900', letterSpacing: 2 }
});

export default Tarot;