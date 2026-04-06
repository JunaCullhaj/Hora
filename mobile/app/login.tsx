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
  Linking,
  Platform,
  ScrollView,
  KeyboardAvoidingView
} from 'react-native';

import { useRouter, Stack } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const Login = () => {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');

    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    if (!password.trim()) {
      setError('Password is required');
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      router.push('/onboarding'); 
    } catch (err: any) {
      const errorMsg = err.message || 'Login failed';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const base = Platform.OS === 'web' ? 'http://localhost:5000' : (process.env.API_URL?.replace('/api', '') || 'http://192.168.0.179:5000');
    Linking.openURL(`${base}/auth/google`);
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
          
          {/* Space Section (Left on Web, Top on Mobile) */}
          <View style={styles.spaceSection}>
            <View style={styles.logoRow}>
                <Image
                  source={require('@/../assets/Logo.png')}
                  style={styles.logo}
                />
              <Text style={styles.logoText}>Hora</Text>
            </View>
            
            <Text style={styles.helloText}>Hello!</Text>
          </View>

          {/* Form Section (Right on Web, Bottom on Mobile) */}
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
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  style={styles.input}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />

                <Text style={styles.label}>Password</Text>
                <TextInput
                  placeholder="••••••••"
                  placeholderTextColor="#999"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  style={styles.input}
                />

                <TouchableOpacity
                  style={styles.button}
                  onPress={handleSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>Log In</Text>
                  )}
                </TouchableOpacity>

                <View style={styles.separator}>
                  <View style={styles.line} />
                  <Text style={styles.orText}>OR</Text>
                  <View style={styles.line} />
                </View>

                <TouchableOpacity
                  style={styles.googleBtn}
                  onPress={handleGoogleLogin}
                >
                  <Image
                    source={{ uri: 'https://www.svgrepo.com/show/355037/google.svg' }}
                    style={styles.googleIcon}
                  />
                  <Text style={styles.googleText}>Google</Text>
                </TouchableOpacity>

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

  // Space Section
  spaceSection: {
    flex: isMobile ? 0 : 1.1,
    justifyContent: isMobile ? 'center' : 'flex-end', 
    alignItems: isMobile ? 'center' : 'flex-start',
    paddingHorizontal: isMobile ? 20 : 50,
    paddingVertical: isMobile ? 60 : 70, 
    backgroundColor: '#050505',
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
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  logoText: {
    color: 'white',
    fontSize: 18,
    marginLeft: 10,
    fontWeight: '700',
  },
  
  helloText: {
    color: '#fff',
    fontSize: isMobile ? 60 : 90,
    fontWeight: '900',
    textAlign: isMobile ? 'center' : 'left',
  },

  // Form Section
  formSection: {
    flex: isMobile ? 0 : 0.9, 
    justifyContent: 'center',
    alignItems: 'center', 
    paddingHorizontal: isMobile ? 15 : 0,
    paddingRight: isMobile ? 15 : 30,
    backgroundColor: '#050505',
    paddingBottom: isMobile ? 40 : 0,
  },
  
  card: {
    width: isMobile ? '100%' : '95%',
    minHeight: isMobile ? 500 : '92%',
    backgroundColor: '#D1D5DB',
    borderRadius: isMobile ? 30 : 45,
    padding: isMobile ? 25 : 50,
  },

  title: {
    fontSize: isMobile ? 28 : 36,
    color: '#111',
    fontWeight: '800',
    marginBottom: isMobile ? 25 : 40,
    textAlign: isMobile ? 'center' : 'left',
  },

  errorBox: {
    backgroundColor: '#fee2e2',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10
  },
  errorText: { color: '#b91c1c' },

  form: { gap: 15 },
  label: {
    color: '#333', 
    fontSize: 14,
    fontWeight: '600',
    marginBottom: -5,
  },
  input: {
    backgroundColor: '#F3F4F6',
    padding: isMobile ? 12 : 15,
    borderRadius: 14,
    color: '#111',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  button: {
    backgroundColor: '#3B0764',
    padding: 18,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 15,
  },
  buttonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  line: { flex: 1, height: 1, backgroundColor: '#C8CBD0' },
  orText: { color: '#666', marginHorizontal: 15, fontSize: 12 },
  googleBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  googleIcon: { width: 20, height: 20, marginRight: 10 },
  googleText: { color: '#000', fontWeight: '700' },
  signupText: {
    textAlign: 'center',
    color: '#555',
    marginTop: 20,
    fontSize: 14,
  },
  signupBold: { color: '#3B0764', fontWeight: '800' }
});

export default Login;