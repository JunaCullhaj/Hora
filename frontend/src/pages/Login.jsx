import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  ScrollView,
  Dimensions,
  Linking
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';

const { width, height } = Dimensions.get('window');

const Login = () => {
  const navigation = useNavigation();
  const { login } = useAuth();

  const [stars, setStars] = useState([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const starArray = Array.from({ length: 60 }).map((_, i) => ({
      id: i,
      size: Math.random() * 3,
      top: Math.random() * height,
      left: Math.random() * width,
    }));
    setStars(starArray);
  }, []);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      await login({ email, password });
      navigation.navigate('Onboarding');
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const base = 'http://localhost:5000'; // change to your API
    Linking.openURL(`${base}/auth/google`);
  };

  return (
    <View style={styles.container}>

      {/* ⭐ Star Background */}
      <View style={styles.starsContainer}>
        {stars.map(star => (
          <View
            key={star.id}
            style={[
              styles.star,
              {
                width: star.size,
                height: star.size,
                top: star.top,
                left: star.left
              }
            ]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        
        {/* LOGO */}
        <View style={styles.logoRow}>
          <Image
            source={require('../assets/Logo.png')}
            style={styles.logo}
          />
          <Text style={styles.logoText}>Hora</Text>
        </View>

        {/* TITLE */}
        <Text style={styles.title}>Log In</Text>

        {/* ERROR */}
        {error !== '' && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* FORM */}
        <View style={styles.form}>
          
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            placeholder="john@example.com"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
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

          {/* LOGIN BUTTON */}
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

          {/* OR */}
          <View style={styles.separator}>
            <View style={styles.line} />
            <Text style={styles.or}>OR</Text>
            <View style={styles.line} />
          </View>

          {/* GOOGLE */}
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

          {/* SIGN UP */}
          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.signup}>
              Don't have an account? <Text style={styles.signupBold}>Sign Up</Text>
            </Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505'
  },

  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20
  },

  starsContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%'
  },

  star: {
    position: 'absolute',
    backgroundColor: 'white',
    borderRadius: 10,
    opacity: 0.7
  },

  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },

  logo: {
    width: 40,
    height: 40,
    borderRadius: 20
  },

  logoText: {
    color: 'white',
    fontSize: 20,
    marginLeft: 10,
    fontWeight: 'bold'
  },

  title: {
    fontSize: 32,
    color: 'white',
    fontWeight: 'bold',
    marginBottom: 20
  },

  errorBox: {
    backgroundColor: '#fee2e2',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10
  },

  errorText: {
    color: '#b91c1c'
  },

  form: {
    gap: 15
  },

  label: {
    color: '#ccc',
    fontSize: 14
  },

  input: {
    backgroundColor: '#111',
    padding: 15,
    borderRadius: 12,
    color: 'white'
  },

  button: {
    backgroundColor: '#240334',
    padding: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 10
  },

  buttonText: {
    color: 'white',
    fontWeight: 'bold'
  },

  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#333'
  },

  or: {
    color: '#aaa',
    marginHorizontal: 10
  },

  googleBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 15
  },

  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 10
  },

  googleText: {
    color: '#000',
    fontWeight: 'bold'
  },

  signup: {
    textAlign: 'center',
    color: '#aaa',
    marginTop: 20
  },

  signupBold: {
    color: '#fff',
    fontWeight: 'bold'
  }
});

export default Login;