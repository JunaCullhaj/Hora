import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const Footer = () => {
  const router = useRouter();

  const getRoute = (name: string) => {
    const paths: { [key: string]: string } = {
      'Home': '/(tabs)',
      'Zodiac Signs': '/zodiac',
      'AI Chatbot': '/AIChatbot',
      'Tarot Readings': '/tarot',
      'Horoscope Forecast': '/horoscope',
      'Natal Chart': '/natal',
      'Games': '/games',
      'About': '/about',
      'Soulmate Compatibility': '/soulmate',
      'Privacy Policy': '/privacypolicy',
    };
    return paths[name] || `/${name.toLowerCase().replace(/\s+/g, '')}`;
  };

  const sections = [
    {
      title: 'Readings',
      links: ['Natal Chart', 'Tarot Readings', 'AI Chatbot', 'Horoscope Forecast']
    },
    {
      title: 'Links',
      links: ['Home', 'Zodiac Signs', 'Games', 'Soulmate Compatibility']
    },
    {
      title: 'Connect',
      links: ['Email', 'About', 'Privacy Policy']
    }
  ];

  const handlePress = (link: string) => {
    if (link === 'Email') {
      Linking.openURL('mailto:support@hora.com');
    } else {
      const route = getRoute(link);
      router.push(route as any);
    }
  };

  return (
    <View style={styles.footer}>
      <View style={styles.container}>
        
        <View style={styles.contentRow}>
          
          {/* Brand Section */}
          <View style={styles.brandSection}>
            <Text style={styles.logoText}>HORA</Text>
            <Text style={styles.description}>
              Merging astronomical precision with spiritual exploration to guide your soul's journey across the stars.
            </Text>
          </View>

          {/* Links Sections */}
          <View style={styles.linksGrid}>
            {sections.map((section) => (
              <View key={section.title} style={styles.sectionColumn}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                {section.links.map((link) => (
                  <TouchableOpacity 
                    key={link} 
                    onPress={() => handlePress(link)}
                    style={styles.linkItem}
                  >
                    <Text style={styles.linkText}>{link}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>

        </View>

        {/* Copyright */}
        <View style={styles.copyrightContainer}>
          <Text style={styles.copyrightText}>
            © 2026 HORA. ALL RIGHTS RESERVED.
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    backgroundColor: '#030303',
    borderTopWidth: 1,
    borderTopColor: 'rgba(168, 85, 247, 0.3)',
    paddingVertical: isMobile ? 40 : 60,
    paddingHorizontal: 20,
  },
  container: {
    maxWidth: 1100,
    alignSelf: 'center',
    width: '100%',
  },
  contentRow: {
    flexDirection: isMobile ? 'column' : 'row',
    justifyContent: 'space-between',
    alignItems: isMobile ? 'center' : 'flex-start',
  },
  brandSection: {
    flex: 1,
    minWidth: isMobile ? '100%' : 250,
    marginBottom: 40,
    alignItems: isMobile ? 'center' : 'flex-start',
  },
  logoText: {
    fontSize: 39,
    fontWeight: 'bold',
    color: '#a855f7',
    letterSpacing: -1,
  },
  description: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 16,
    lineHeight: 23,
    marginTop: 15,
    maxWidth: 300,
    textAlign: isMobile ? 'center' : 'left',
  },
  linksGrid: {
    flex: 2,
    flexDirection: isMobile ? 'column' : 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: isMobile ? 30 : 20,
    // Add bottom margin on mobile to push the copyright down
    marginBottom: isMobile ? 20 : 0, 
  },
  sectionColumn: {
    minWidth: 120,
    alignItems: isMobile ? 'center' : 'flex-start',
  },
  sectionTitle: {
    color: '#a855f7',
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 15,
  },
  linkItem: {
    paddingVertical: 6,
  },
  linkText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    textAlign: isMobile ? 'center' : 'left',
  },
  copyrightContainer: {
    marginTop: isMobile ? 90 : 100, 
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    paddingTop: 30,
    alignItems: 'center',
  },
  copyrightText: {
    color: 'rgba(255, 255, 255, 0.3)',
    fontSize: 11,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
});

export default Footer;