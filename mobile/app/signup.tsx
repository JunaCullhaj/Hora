import React, { useState } from 'react';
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
  KeyboardAvoidingView
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';

const { width, height } = Dimensions.get('window');
const isMobile = width < 768;

const SignUp = () => {
  const router = useRouter();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    
    if (!fullName.trim()) {
      setError('Full name is required');
      return;
    }

    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (email && !email.match(/^\w+(([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+)$/)) {
      setError('Please provide a valid email address');
      return;
    }

    setLoading(true);
    try {
      await register({ fullName, email, password });
      router.push('/onboarding');
    } catch (err: any) {
      const errorMsg = err.message || 'Sign up failed. Please try again.';
      setError(errorMsg);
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
      
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mainWrapper}>
          
          {/* 🌌 TOP/LEFT SECTION: BRANDING */}
          <View style={styles.leftSection}>
            <View style={styles.glowEffect} />
            
            <View style={styles.logoPosition}>
              <View style={styles.logoRow}>
                <TouchableOpacity 
                   onPress={() => router.push('/home')} 
                   activeOpacity={0.7}
                >
                  <Image 
                    source={require('@/../assets/Logo.png')} 
                    style={styles.logoIcon} 
                  />
                </TouchableOpacity>
                <Text style={styles.logoText}>Hora</Text>
              </View>
            </View>

            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeText}>Welcome!</Text>
            </View>
          </View>

          {/* 📄 BOTTOM/RIGHT SECTION: FORM */}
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
                    placeholder="JOHN DOE"
                    placeholderTextColor="#94a3b8"
                    value={fullName}
                    onChangeText={setFullName}
                    style={styles.inputField}
                  />

                  <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
                  <TextInput
                    placeholder="USER@HORA.SYSTEM"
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
                  />

                  <Text style={styles.inputLabel}>CONFIRM PASSWORD</Text>
                  <TextInput
                    placeholder="••••••••"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    style={styles.inputField}
                  />

                  <TouchableOpacity 
                    style={styles.signUpButton} 
                    onPress={handleSubmit} 
                    disabled={loading}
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
                  >
                    <Text style={styles.loginBaseText}>
                      ALREADY HAVE AN ACCOUNT? <Text style={styles.loginHighlight}>LOG IN</Text>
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

  // Left Section (Branding)
  leftSection: {
    flex: isMobile ? 0 : 1.2,
    backgroundColor: '#050505',
    justifyContent: isMobile ? 'center' : 'flex-end',
    alignItems: isMobile ? 'center' : 'flex-start',
    paddingHorizontal: isMobile ? 20 : 60,
    paddingVertical: isMobile ? 40 : 60,
  },
  glowEffect: {
    position: 'absolute',
    width: isMobile ? 300 : 600,
    height: isMobile ? 300 : 600,
    borderRadius: isMobile ? 150 : 300,
    backgroundColor: 'rgba(46, 16, 101, 0.12)',
    top: isMobile ? '10%' : '20%',
    left: isMobile ? '10%' : '-10%',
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
  welcomeText: {
    color: '#E2E8F0',
    fontSize: isMobile ? 50 : 80,
    fontWeight: '900',
    letterSpacing: -2,
    textAlign: isMobile ? 'center' : 'left',
  },
  welcomeContainer: {
    marginBottom: isMobile ? 0 : 20,
  },

  // Right Section (Form)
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
    width: isMobile ? '100%' : '100%',
    minHeight: isMobile ? 550 : height * 0.94,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 20,
    overflow: 'hidden',
  },
  cardContent: {
    padding: isMobile ? 30 : 50,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: isMobile ? 32 : 38,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: isMobile ? 20 : 30,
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
    marginTop: 15,
    letterSpacing: 1.5,
  },
  inputField: {
    backgroundColor: '#f1f5f9',
    borderRadius: 15,
    padding: isMobile ? 14 : 16,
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
    marginTop: 35,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
  },
  loginLink: {
    marginTop: 30,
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
    color: '#1e1b4b',
    fontWeight: '900',
  },
  errorBox: {
    backgroundColor: '#fecaca',
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 10,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 1,
  }
});

export default SignUp;