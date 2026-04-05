import React, { useEffect, useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  SafeAreaView, 
  Dimensions, 
  StatusBar,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const Welcome = () => {
  const router = useRouter();

  const stars = useMemo(() => {
    return Array.from({ length: 60 }).map((_, i) => ({
      id: i,
      size: Math.random() * 3 + 1,
      top: Math.random() * 100 + '%',
      left: Math.random() * 100 + '%',
      opacity: Math.random() * 0.7 + 0.3,
    }));
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* --- BACKGROUND LAYER --- */}
      <View style={StyleSheet.absoluteFill}>
        {stars.map((star) => (
          <View
            key={star.id}
            style={[
              styles.star,
              {
                width: star.size,
                height: star.size,
                top: star.top as any,
                left: star.left as any,
                opacity: star.opacity,
              },
            ]}
          />
        ))}

        <View style={[styles.glowSphere, { top: '50%', left: isMobile ? '20%' : '70%', backgroundColor: 'rgba(168, 85, 247, 0.15)' }]} />
        <View style={[styles.glowSphere, { bottom: '20%', right: '0%', backgroundColor: 'rgba(124, 58, 237, 0.15)' }]} />
      </View>

      {/* --- HEADER --- */}
      <SafeAreaView style={styles.headerContainer}>
        <View style={styles.header}>
          <View style={styles.logoGroup}>
            <Image 
              source={require('@/assets/Logo.png')} 
              style={styles.logo} 
            />
            <Text style={styles.logoText}>Hora</Text>
          </View>

          {/* HIDDEN ON MOBILE */}
          {!isMobile && (
            <View style={{ flexDirection: 'row', gap: 25 }}>
              <Text style={styles.navLink} onPress={() => router.push('/login')}>Natal Chart</Text>
              <Text style={styles.navLink} onPress={() => router.push('/login')}>Human Design</Text>
              <Text style={styles.navLink} onPress={() => router.push('/login')}>Astrology AI</Text>
            </View>
          )}
          
          <TouchableOpacity 
            style={styles.tryNowBtn}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.tryNowText}>Try Now</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* --- HERO SECTION --- */}
      <View style={styles.heroSection}>
        <Text style={styles.heroTitle}>Cosmic Insights</Text>
        <Text style={styles.heroSubtitle}>
          Discover the mysteries of the universe through the ancient art of astrology.
        </Text>

        {/* --- ACTION BUTTONS --- */}
        <View style={isMobile ? styles.buttonGroupMobile : styles.buttonGroupDesktop}>
          <TouchableOpacity 
            style={isMobile ? styles.primaryBtnMobile : styles.primaryBtnDesktop}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.primaryBtnText}>Explore Your Chart</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={isMobile ? styles.secondaryBtnMobile : styles.secondaryBtnDesktop}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.secondaryBtnText}>Navigate Your Day</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
    alignItems: 'center',
    justifyContent: 'center',
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  glowSphere: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 150,
    ...Platform.select({
      android: { elevation: 20 },
      web: { filter: 'blur(80px)' }
    }),
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    width: '100%',
    zIndex: 50,
    marginTop: Platform.OS === 'android' ? 30 : 10
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: isMobile ? 25 : 40,
    paddingVertical: 15,
  },
  logoGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#a855f7',
  },
  logoText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 10,
    letterSpacing: -0.5,
  },
  navLink: {
    color: '#fff', 
    fontSize: 16
  },
  tryNowBtn: {
    backgroundColor: '#a855f7',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  tryNowText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  heroSection: {
    paddingHorizontal: 25,
    alignItems: 'center',
    width: '100%',
  },
  heroTitle: {
    fontSize: isMobile ? 42 : 64,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -1,
  },
  heroSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 440,
    marginBottom: 40,
  },
  // Desktop Buttons
  buttonGroupDesktop: {
    flexDirection: 'row',
    gap: 15,
  },
  primaryBtnDesktop: {
    backgroundColor: '#a855f7',
    width: 200,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryBtnDesktop: {
    borderWidth: 2,
    borderColor: '#a855f7',
    width: 200,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  // Mobile Buttons
  buttonGroupMobile: {
    width: '100%',
    gap: 15,
    paddingHorizontal: 20,
  },
  primaryBtnMobile: {
    backgroundColor: '#a855f7',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryBtnMobile: {
    borderWidth: 2,
    borderColor: '#a855f7',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Welcome;