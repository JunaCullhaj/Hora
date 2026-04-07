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
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  Animated,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';

const { width, height } = Dimensions.get('window');
const isMobile = width < 768;

const EMAIL_REGEX = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;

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

// ─── Main Component ──────────────────────────────────────────────────────────
const SignUp = () => {
  const router = useRouter();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Generate stars once
  const stars = useMemo(() => generateStars(isMobile ? 80 : 150), []);

  const validate = (): string | null => {
    if (!fullName.trim() || fullName.trim().length < 2)
      return 'Full name must be at least 2 characters';
    if (!email.trim())
      return 'Email is required';
    if (!EMAIL_REGEX.test(email.trim()))
      return 'Please enter a valid email address';
    if (password.length < 8)
      return 'Password must be at least 8 characters';
    if (password !== confirmPassword)
      return 'Passwords do not match';
    return null;
  };

  const handleSubmit = async () => {
    setError('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      await register({ fullName: fullName.trim(), email: email.trim().toLowerCase(), password });
      router.push('/onboarding');
    } catch (err: any) {
      setError(err.message || 'Sign up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <Stack.Screen options={{ headerShown: false }} />

      {/* Stars Background */}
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

          {/* BRANDING SECTION */}
          <View style={styles.leftSection}>
            <View style={styles.glowEffect} />

            <View style={styles.logoPosition}>
              <TouchableOpacity
                onPress={() => router.push('/')}
                activeOpacity={0.7}
                style={styles.logoRow}
              >
                <Image
                  source={require('@/../assets/Logo.png')}
                  style={styles.logoIcon}
                />
                <Text style={styles.logoText}>Hora</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeText}>Welcome!</Text>
            </View>
          </View>

          {/* FORM SECTION */}
          <View style={styles.rightSection}>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Sign Up</Text>

                {error ? (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{error.toUpperCase()}</Text>
                  </View>
                ) : null}

                <View style={styles.form}>
                  <Text style={styles.inputLabel}>FULL NAME</Text>
                  <TextInput
                    placeholder="Junah Dumdum"
                    placeholderTextColor="#94a3b8"
                    value={fullName}
                    onChangeText={setFullName}
                    style={styles.inputField}
                    autoCorrect={false}
                  />

                  <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
                  <TextInput
                    placeholder="user@hora.system"
                    placeholderTextColor="#94a3b8"
                    value={email}
                    onChangeText={setEmail}
                    style={styles.inputField}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />

                  <Text style={styles.inputLabel}>PASSWORD</Text>
                  <TextInput
                    placeholder="••••••••"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    style={styles.inputField}
                    autoCapitalize="none"
                  />

                  <Text style={styles.inputLabel}>CONFIRM PASSWORD</Text>
                  <TextInput
                    placeholder="••••••••"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    style={styles.inputField}
                    autoCapitalize="none"
                    onSubmitEditing={handleSubmit}
                  />

                  <TouchableOpacity
                    style={[styles.signUpButton, loading && styles.signUpButtonDisabled]}
                    onPress={handleSubmit}
                    disabled={loading}
                    activeOpacity={0.8}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.buttonText}>CREATE ACCOUNT</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => router.push('/login')}
                    style={styles.loginLink}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.loginBaseText}>
                      ALREADY HAVE AN ACCOUNT?{' '}
                      <Text style={styles.loginHighlight}>LOG IN</Text>
                    </Text>
                  </TouchableOpacity>
                </View>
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
  leftSection: {
    flex: isMobile ? 0 : 1.2,
    justifyContent: isMobile ? 'center' : 'flex-end',
    alignItems: isMobile ? 'center' : 'flex-start',
    paddingHorizontal: isMobile ? 20 : 60,
    paddingVertical: isMobile ? 40 : 60,
    backgroundColor: 'transparent',
  },
  glowEffect: {
    position: 'absolute',
    width: isMobile ? 300 : 600,
    height: isMobile ? 300 : 600,
    borderRadius: isMobile ? 150 : 300,
    backgroundColor: 'rgba(46, 16, 101, 0.18)',
    top: isMobile ? '10%' : '20%',
    left: isMobile ? '10%' : '-10%',
    zIndex: -1,
  },
  logoPosition: {
    position: isMobile ? 'relative' : 'absolute',
    top: isMobile ? 0 : 60,
    left: isMobile ? 0 : 60,
    marginBottom: isMobile ? 10 : 0,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIcon: {
    width: 35,
    height: 35,
    borderRadius: 18,
  },
  logoText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
    marginLeft: 12,
  },
  welcomeContainer: {
    marginBottom: isMobile ? 0 : 20,
  },
  welcomeText: {
    color: '#E2E8F0',
    fontSize: isMobile ? 50 : 100,
    fontWeight: '900',
    letterSpacing: -2,
    textAlign: isMobile ? 'center' : 'left',
  },
  rightSection: {
    flex: isMobile ? 0 : 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: isMobile ? 15 : 0,
    paddingRight: isMobile ? 15 : 30,
    paddingBottom: isMobile ? 40 : 0,
  },
  card: {
    backgroundColor: '#cbd5e1',
    borderRadius: isMobile ? 30 : 45,
    width: '94%',
    minHeight: isMobile ? 400 : height * 0.8,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 20,
    marginTop: isMobile ? 0 : 30,
  },
  cardContent: {
    padding: isMobile ? 30 : 50,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: isMobile ? 32 : 40,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: isMobile ? 20 : 10,
    textAlign: isMobile ? 'center' : 'left',
  },
  form: {
    width: '100%',
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#334155',
    marginBottom: 8,
    marginTop: 10,
    letterSpacing: 1.5,
  },
  inputField: {
    backgroundColor: '#f1f5f9',
    borderRadius: 15,
    padding: isMobile ? 14 : 18,
    fontSize: 14,
    color: '#0f172a',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  signUpButton: {
    backgroundColor: '#2e1065',
    borderRadius: 35,
    padding: 18,
    alignItems: 'center',
    marginTop: 20,
  },
  signUpButtonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  loginLink: {
    marginTop: 20,
    alignItems: 'center',
  },
  loginBaseText: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textAlign: 'center',
  },
  loginHighlight: {
    color: '#2e1065',
    fontWeight: '900',
  },
  errorBox: {
    backgroundColor: '#fecaca',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 10,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 1,
  },
});

export default SignUp;