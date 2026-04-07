import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Dimensions,
  Linking,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
  Animated,
} from 'react-native';

import { useRouter, Stack } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';

const { width, height } = Dimensions.get('window');
const isMobile = width < 768;

// ─── Star Logic ─────────────────────────────────────────────────────────────
interface StarData {
  id: number;
  x: number;
  y: number;
  size: number;
  opacityBase: number;
  anim: Animated.Value;
  duration: number;
  delay: number;
}

function generateStars(count: number): StarData[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * width,
    y: Math.random() * (isMobile ? height * 0.4 : height),
    size: Math.random() * 2.5 + 0.5,
    opacityBase: Math.random() * 0.4 + 0.1,
    anim: new Animated.Value(0),
    duration: Math.random() * 2000 + 1500,
    delay: Math.random() * 3000,
  }));
}

const Star = ({ star }: { star: StarData }) => {
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(star.delay),
        Animated.timing(star.anim, {
          toValue: 1,
          duration: star.duration,
          useNativeDriver: true,
        }),
        Animated.timing(star.anim, {
          toValue: 0,
          duration: star.duration,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const opacity = star.anim.interpolate({
    inputRange: [0, 1],
    outputRange: [star.opacityBase, 1],
  });

  return (
    <Animated.View
      style={[
        styles.star,
        {
          left: star.x,
          top: star.y,
          width: star.size,
          height: star.size,
          borderRadius: star.size / 2,
          opacity,
        },
      ]}
    />
  );
};

// ─── Login Component ─────────────────────────────────────────────────────────
const Login = () => {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const stars = useMemo(() => generateStars(isMobile ? 80 : 150), []);

  const handleSubmit = async () => {
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Email and Password are required');
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      router.push('/onboarding');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const base =
      Platform.OS === 'web'
        ? 'http://localhost:5000'
        : `http://${process.env.EXPO_PUBLIC_API_IP || '172.20.10.3'}:5000`;
    Linking.openURL(`${base}/auth/google`);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {stars.map((star) => (
          <Star key={star.id} star={star} />
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.mainWrapper}>
          
          <View style={styles.spaceSection}>
            <View style={styles.glowEffect} />
            <View style={styles.logoRow}>
              <Image
                source={require('@/../assets/Logo.png')}
                style={styles.logo}
              />
              <Text style={styles.logoText}>Hora</Text>
            </View>
            <Text style={styles.helloText}>Hello!</Text>
          </View>

          <View style={styles.formSection}>
            <View style={styles.card}>
              <Text style={styles.title}>Log In</Text>

              {error !== '' && (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <View style={styles.form}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  placeholder="john@example.com"
                  placeholderTextColor="#94a3b8"
                  value={email}
                  onChangeText={setEmail}
                  style={styles.input}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />

                <Text style={styles.label}>Password</Text>
                <TextInput
                  placeholder="••••••••"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  style={styles.input}
                />

                <TouchableOpacity
                  style={styles.button}
                  onPress={handleSubmit}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>Log In</Text>
                  )}
                </TouchableOpacity>

                {/* ─── HIDE GOOGLE SECTION ON MOBILE ─── */}
                {!isMobile && (
                  <>
                    <View style={styles.separator}>
                      <View style={styles.line} />
                      <Text style={styles.orText}>OR</Text>
                      <View style={styles.line} />
                    </View>

                    <TouchableOpacity
                      style={styles.googleBtn}
                      onPress={handleGoogleLogin}
                      activeOpacity={0.7}
                    >
                      <Image
                        source={{ uri: 'https://www.svgrepo.com/show/355037/google.svg' }}
                        style={styles.googleIcon}
                      />
                      <Text style={styles.googleText}>Google</Text>
                    </TouchableOpacity>
                  </>
                )}

                <TouchableOpacity onPress={() => router.push('/signup')}>
                  <Text style={styles.signupText}>
                    Don't have an account? <Text style={styles.signupBold}>Sign Up</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  mainWrapper: {
    flex: 1,
    flexDirection: isMobile ? 'column' : 'row',
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },
  spaceSection: {
    flex: isMobile ? 0 : 1.1,
    justifyContent: isMobile ? 'center' : 'flex-end',
    alignItems: isMobile ? 'center' : 'flex-start',
    paddingHorizontal: isMobile ? 20 : 50,
    paddingVertical: isMobile ? 60 : 70,
    backgroundColor: 'transparent',
  },
  glowEffect: {
    position: 'absolute',
    width: isMobile ? 300 : 500,
    height: isMobile ? 300 : 500,
    borderRadius: 250,
    backgroundColor: 'rgba(59, 7, 100, 0.25)',
    top: isMobile ? '10%' : '15%',
    left: isMobile ? '5%' : '-10%',
    zIndex: -1,
  },
  logoRow: {
    position: isMobile ? 'relative' : 'absolute',
    top: isMobile ? 0 : 50,
    left: isMobile ? 0 : 50,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: isMobile ? 20 : 0,
  },
  logo: {
    width: 35,
    height: 35,
    borderRadius: 18,
  },
  logoText: {
    color: 'white',
    fontSize: 22,
    marginLeft: 12,
    fontWeight: '800',
  },
  helloText: {
    color: '#fff',
    fontSize: isMobile ? 60 : 100,
    fontWeight: '900',
    textAlign: isMobile ? 'center' : 'left',
    letterSpacing: -2,
  },
  formSection: {
    flex: isMobile ? 0 : 0.9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: isMobile ? 15 : 0,
    paddingRight: isMobile ? 15 : 30,
    paddingBottom: isMobile ? 40 : 0,
  },
  card: {
    width: isMobile ? '100%' : '90%',
    minHeight: isMobile ? 400 : height * 0.8, 
    backgroundColor: '#cbd5e1',
    borderRadius: isMobile ? 30 : 45,
    padding: isMobile ? 25 : 50,
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  title: {
    fontSize: isMobile ? 32 : 40,
    color: '#0f172a',
    fontWeight: '900',
    marginBottom: isMobile ? 25 : 20,
    textAlign: isMobile ? 'center' : 'left',
  },
  errorBox: {
    backgroundColor: '#fee2e2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  errorText: { color: '#b91c1c', fontWeight: '700', textAlign: 'center', fontSize: 12 },
  form: { gap: 15 },
  label: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: -5,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#f1f5f9',
    padding: isMobile ? 14 : 18,
    borderRadius: 16,
    color: '#0f172a',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  button: {
    backgroundColor: '#2e1065',
    padding: 18,
    borderRadius: 35,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 1,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  line: { flex: 1, height: 1, backgroundColor: '#94a3b8' },
  orText: { color: '#64748b', marginHorizontal: 15, fontSize: 11, fontWeight: '700' },
  googleBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  googleIcon: { width: 20, height: 20, marginRight: 10 },
  googleText: { color: '#0f172a', fontWeight: '700' },
  signupText: {
    textAlign: 'center',
    color: '#475569',
    marginTop: 15,
    fontSize: 14,
  },
  signupBold: { color: '#2e1065', fontWeight: '900' }
});

export default Login;