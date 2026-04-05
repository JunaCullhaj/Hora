import React, { useMemo, useEffect, useRef } from 'react';
import { 
  View, 
  ScrollView, 
  StyleSheet, 
  SafeAreaView, 
  Dimensions, 
  Animated, 
  Platform,
  StatusBar
} from 'react-native';
import Footer from '@/src/components/Footer';

const { width, height } = Dimensions.get('window');

const isMobile = width < 768;
const STAR_COUNT = isMobile ? 40 : 80;

export const PageWrapper = ({ children }: { children: React.ReactNode }) => {
  // Use 0 to 1 for easier math
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Smoother infinite loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const stars = useMemo(() => {
    return Array.from({ length: STAR_COUNT }).map((_, i) => ({
      id: i,
      size: Math.random() * (isMobile ? 1.5 : 2.5) + 0.8,
      // Use absolute numbers calculated from dimensions for better stability
      x: Math.random() * width,
      y: Math.random() * height,
      // Random delay so they don't all blink at the exact same time
      opacityBase: Math.random() * 0.4 + 0.2,
    }));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Background Layer */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {stars.map((star) => (
          <Animated.View
            key={star.id}
            style={[
              styles.star,
              {
                left: star.x,
                top: star.y,
                width: star.size,
                height: star.size,
                borderRadius: star.size / 2,
                opacity: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [star.opacityBase, 1], // Twinkle between its base and full brightness
                }),
              },
            ]}
          />
        ))}
        
        <View style={styles.topGlow} />
        <View style={styles.bottomGlow} />
      </View>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.childrenWrapper}>
          {children}
        </View>
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#050505' 
  },
  scrollView: { 
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1, 
    paddingTop: Platform.OS === 'ios' ? 20 : 10,
    paddingBottom: 0,
  },
  childrenWrapper: {
    flex: 1,
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    paddingHorizontal: isMobile ? 20 : 40,
    marginBottom: 0,
    paddingBottom: 0,
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },
  topGlow: {
    position: 'absolute',
    top: -height * 0.2,
    right: -width * 0.2,
    width: width,
    height: width,
    borderRadius: width / 2,
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
    ...Platform.select({
      web: { filter: 'blur(100px)' },
      default: { opacity: 0.5 }
    }),
  },
  bottomGlow: {
    position: 'absolute',
    bottom: -height * 0.1,
    left: -width * 0.3,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width / 4,
    backgroundColor: 'rgba(79, 70, 229, 0.05)',
    ...Platform.select({
      web: { filter: 'blur(120px)' },
      default: { opacity: 0.4 }
    }),
  }
});