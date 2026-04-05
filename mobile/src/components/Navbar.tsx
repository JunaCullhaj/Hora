import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  Image, 
  TouchableOpacity, 
  StyleSheet, 
  Platform, 
  Animated, 
  Dimensions 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');
const isMobile = width < 768;
const logoImg = require('@/assets/Logo.png');

const Navbar = ({ scrollY }: { scrollY: Animated.Value }) => {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuAnim = useRef(new Animated.Value(0)).current;

  const toggleMenu = () => {
    const toValue = menuOpen ? 0 : 1;
    if (!menuOpen) setMenuOpen(true); // Show view before animating in
    
    Animated.timing(menuAnim, {
      toValue,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      if (menuOpen) setMenuOpen(false); // Hide view after animating out
    });
  };

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 50],
    outputRange: [0, 1],
    extrapolate: 'clamp', // Fixed typo here
  });

  const navItems = [
    { label: 'Home', route: '/home' },
    { label: 'Zodiac', route: '/zodiac' },
    { label: 'Hora AI', route: '/aIChatbot' },
    { label: 'Games', route: '/games' },
    { label: 'About', route: '/about' },
  ];

  const handleNavigate = (route: string) => {
    setMenuOpen(false);
    menuAnim.setValue(0); // Fixed: Use .setValue(0) for Animated.Value
    router.push(route as any);
  };

  return (
    <View style={styles.header}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: headerOpacity }]}>
        <BlurView 
          intensity={Platform.OS === 'ios' ? 30 : 50} 
          tint="dark" 
          style={StyleSheet.absoluteFill} 
        />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]} />
      </Animated.View>
      
      <View style={styles.nav}>
        <TouchableOpacity 
          style={styles.logoContainer} 
          onPress={() => handleNavigate('/home')}
        >
          <Image source={logoImg} style={styles.logo} />
          <Text style={styles.brandText}>Hora</Text>
        </TouchableOpacity>

        <View style={styles.rightSection}>
          {!isMobile && (
            <View style={styles.linksContainer}>
              {navItems.map((item) => (
                <TouchableOpacity key={item.label} onPress={() => handleNavigate(item.route)}>
                  <Text style={styles.linkText}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <TouchableOpacity 
            style={styles.profileIcon}
            onPress={() => handleNavigate('/profile')}
          >
            <Ionicons name="person-outline" size={20} color="white" />
          </TouchableOpacity>

          {isMobile && (
            <TouchableOpacity style={styles.menuButton} onPress={toggleMenu}>
              <Ionicons 
                name={menuOpen ? "close-outline" : "menu-outline"} 
                size={30} 
                color="white" 
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Mobile Dropdown Menu */}
      {menuOpen && isMobile && (
        <Animated.View 
          style={[
            styles.mobileMenu, 
            { 
              opacity: menuAnim,
              transform: [{ translateY: menuAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-20, 0]
              })}]
            }
          ]}
        >
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.mobileLinksContainer}>
            {navItems.map((item) => (
              <TouchableOpacity 
                key={item.label} 
                style={styles.mobileLink} 
                onPress={() => handleNavigate(item.route)}
              >
                <Text style={styles.mobileLinkText}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.3)" />
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    position: 'absolute', 
    top: 0,
    left: 0,
    right: 0,
    width: '100%',
    zIndex: 1000,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
  },
  nav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: isMobile ? 20 : 60, 
    height: 70,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  brandText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: isMobile ? 15 : 40,
  },
  linksContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 30,
  },
  linkText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
    opacity: 0.8,
  },
  profileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  menuButton: {
    padding: 5,
  },
  mobileMenu: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 120 : 80,
    left: 20,
    right: 20,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    elevation: 10,
  },
  mobileLinksContainer: {
    padding: 10,
  },
  mobileLink: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    marginRight: 20,
  },
  mobileLinkText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '500',
  },
});

export default Navbar;