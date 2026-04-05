import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  Animated, 
  StyleSheet, 
  Dimensions, 
  Platform,
  StatusBar
} from 'react-native';
import { Stack } from 'expo-router';
import { Compass, Sparkles, ShieldCheck, Users } from 'lucide-react-native';
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const About = () => {
  const scrollY = useRef(new Animated.Value(0)).current;

  const missionCards = [
    {
      icon: <Compass size={24} color="#a855f7" />,
      title: "Personalized Guidance",
      desc: "We use high-precision astronomical data to calculate your unique birth chart."
    },
    {
      icon: <Sparkles size={24} color="#a855f7" />,
      title: "AI-Powered Insights",
      desc: "Our 'Hora AI' merges ancient wisdom with NLP to answer your questions."
    },
    {
      icon: <ShieldCheck size={24} color="#a855f7" />,
      title: "Mindful Privacy",
      desc: "Your cosmic data is sacred. Readings are encrypted and never shared."
    },
    {
      icon: <Users size={24} color="#a855f7" />,
      title: "Global Community",
      desc: "Join thousands of seekers. A space for everyone to grow together."
    }
  ];

  return (
    <View style={styles.mainContainer}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />
      <Navbar scrollY={scrollY} />

      <PageWrapper>
        {/* We use a View here because PageWrapper provides the ScrollView */}
        <View style={styles.content}>
          
          {/* Hero Section */}
          <View style={styles.hero}>
            <Text style={styles.heroTitle}>Our Cosmic Purpose</Text>
            <Text style={styles.heroSubtitle}>
              Hora was founded on the belief that the stars are not just distant lights, but a map to understanding our inner selves.
            </Text>
          </View>

          {/* Mission Grid */}
          <View style={styles.grid}>
            {missionCards.map((card, idx) => (
              <View key={idx} style={styles.card}>
                <View style={styles.iconContainer}>{card.icon}</View>
                <View style={styles.cardTextContent}>
                  <Text style={styles.cardTitle}>{card.title}</Text>
                  <Text style={styles.cardDesc}>{card.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Stats Section - Fixed for Mobile/Web */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>12k+</Text>
              <Text style={styles.statLabel}>DAILY{"\n"}HOROSCOPES</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.statItem}>
              <Text style={styles.statValue}>99%</Text>
              <Text style={styles.statLabel}>CHART{"\n"}ACCURACY</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.statItem}>
              <Text style={styles.statValue}>50k+</Text>
              <Text style={styles.statLabel}>COSMIC{"\n"}SEEKERS</Text>
            </View>
          </View>
        </View>
      </PageWrapper>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#050505',
  },
  content: {
    paddingHorizontal: isMobile ? 20 : '10%',
    paddingTop: isMobile ? 200 : 200,
    paddingBottom: 80,
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: isMobile ? 40 : 60,
  },
  heroTitle: {
    fontSize: isMobile ? 32 : 48,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 15,
  },
  heroSubtitle: {
    fontSize: isMobile ? 16 : 18,
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 700,
    marginBottom: 30,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 60,
  },
  card: {
    width: isMobile ? '100%' : '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 24,
    padding: isMobile ? 20 : 28,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  iconContainer: {
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    padding: 10,
    borderRadius: 12,
  },
  cardTextContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.4)',
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: isMobile ? 25 : 30,
    paddingVertical: isMobile ? 30 : 40,
    paddingHorizontal: isMobile ? 10 : 0,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    gap: isMobile ? 5 : 0,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  divider: {
    width: 1,
    height: isMobile ? 30 : 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  statValue: {
    fontSize: isMobile ? 24 : 32,
    fontWeight: '900',
    color: '#a855f7',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: isMobile ? 8 : 10,
    color: 'rgba(255, 255, 255, 0.3)',
    letterSpacing: isMobile ? 1 : 2,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default About;