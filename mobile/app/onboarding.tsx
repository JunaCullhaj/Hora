import React, { useEffect, useState } from 'react';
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, Stack, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';
import { authAPI, astroAPI } from '@/src/services/api';
import { PageWrapper } from '@/src/components/PageWrapper';

const { width, height } = Dimensions.get('window');
const isMobile = width < 768;

const Onboarding = () => {
  const router = useRouter();
  const { user, loading: authLoading, refetchUser } = useAuth();
  const { token } = useLocalSearchParams();

  useEffect(() => {
    const handleOAuthToken = async () => {
      if (!token) return;
      const tokenValue = Array.isArray(token) ? token[0] : token;
      if (!tokenValue) return;

      try {
        await AsyncStorage.setItem('token', tokenValue);
        const fetchedUser = await refetchUser();
        if (fetchedUser?.birth?.date && fetchedUser?.birth?.place) {
          router.replace('/home');
        }
      } catch (err) {
        console.error('OAuth token handling failed:', err);
      }
    };

    handleOAuthToken();
  }, [token, refetchUser, router]);

  // Form State
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [hour, setHour] = useState('');
  const [minute, setMinute] = useState('');
  const [birthPlace, setBirthPlace] = useState('');
  const [birthCoordinates, setBirthCoordinates] = useState({ latitude: 0, longitude: 0 });
  const [suggestions, setSuggestions] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePlaceChange = async (text: string) => {
    setBirthPlace(text);
    if (text.length > 2) {
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(text)}&limit=5&addressdetails=1`);
        const data = await response.json();
        setSuggestions(data);
      } catch (err) {
        setSuggestions([]);
      }
    } else {
      setSuggestions([]);
    }
  };

  const calculateTimezone = (longitude: number) => {
    let tz = Math.round(longitude / 15);
    return Math.max(-12, Math.min(14, tz));
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
    } else if (user.birth?.date && user.birth?.place) {
      router.push('/home');
    }
  }, [user, authLoading]);

  const handleCompleteProfile = async () => {
    setError('');
    const d = Number(day);
    const m = Number(month);
    const y = Number(year);
    const h = Number(hour);
    const min = Number(minute);

    if (d < 1 || d > 31 || m < 1 || m > 12 || y < 1900 || y > new Date().getFullYear()) {
      setError('Please enter a valid birth date');
      return;
    }
    if (!birthPlace.trim()) {
      setError('Please enter your birth place');
      return;
    }

    setLoading(true);
    try {
      // Geocode the birth place
      let coords = birthCoordinates;
      if (birthPlace.trim() && (!coords.latitude || !coords.longitude || coords.latitude === 0)) {
        try {
          const geocodeResponse = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(birthPlace.trim())}&limit=1`);
          const geocodeData = await geocodeResponse.json();
          if (geocodeData && geocodeData.length > 0) {
            coords = {
              latitude: parseFloat(geocodeData[0].lat),
              longitude: parseFloat(geocodeData[0].lon)
            };
            setBirthCoordinates(coords);
          } else {
            setError('Could not find coordinates for this location. Please try a different city name.');
            setLoading(false);
            return;
          }
        } catch (geocodeError) {
          console.warn('Geocoding failed:', geocodeError);
          setError('Failed to geocode location. Please try again.');
          setLoading(false);
          return;
        }
      }

      const birthData = {
        date: d,
        month: m,
        year: y,
        hour: h,
        minute: min,
        place: birthPlace,
        latitude: coords.latitude,
        longitude: coords.longitude,
        timezone: calculateTimezone(coords.longitude)
      };

      await authAPI.updateProfile({ birth: birthData });
      await refetchUser();
      const natalResult = await astroAPI.getNatal(birthData);
      if (!natalResult || !natalResult.data) {
        throw new Error('No data received from astrology API');
      }
      router.push('/home');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to calculate your chart.');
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
          
          {/* 🌌 LEFT/TOP SECTION: BRANDING */}
          <View style={styles.leftSection}>
            <View style={styles.glowEffect} />
            <View style={styles.logoPosition}>
              <View style={styles.logoRow}>
                <TouchableOpacity 
                   onPress={() => router.push('/')} 
                   activeOpacity={0.7}
                >
                  <Image source={require('@/../assets/Logo.png')} style={styles.logoIcon} />
                </TouchableOpacity>
                <Text style={styles.logoText}>Hora</Text>
              </View>
            </View>

            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeText}>Almost{"\n"}There!</Text>
            </View>
          </View>

          {/* 📄 RIGHT/BOTTOM SECTION: FORM */}
          <View style={styles.rightSection}>
            <PageWrapper>
              <View style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>Final Steps</Text>
                  <Text style={styles.subtitle}>Enter your birth details to calculate your cosmic chart accurately.</Text>

                  {error ? (
                    <View style={styles.errorBox}>
                      <Text style={styles.errorText}>{error.toUpperCase()}</Text>
                    </View>
                  ) : null}

                  <View style={styles.form}>
                    <Text style={styles.sectionHeader}>DATE OF BIRTH</Text>
                    <View style={styles.grid}>
                      <View style={styles.gridItem}>
                        <Text style={styles.inputLabel}>DAY</Text>
                        <TextInput placeholder="DD" value={day} onChangeText={setDay} keyboardType="numeric" style={styles.inputField} maxLength={2} />
                      </View>
                      <View style={styles.gridItem}>
                        <Text style={styles.inputLabel}>MONTH</Text>
                        <TextInput placeholder="MM" value={month} onChangeText={setMonth} keyboardType="numeric" style={styles.inputField} maxLength={2} />
                      </View>
                      <View style={styles.gridItem}>
                        <Text style={styles.inputLabel}>YEAR</Text>
                        <TextInput placeholder="YYYY" value={year} onChangeText={setYear} keyboardType="numeric" style={styles.inputField} maxLength={4} />
                      </View>
                    </View>

                    <Text style={styles.sectionHeader}>TIME OF BIRTH</Text>
                    <View style={styles.grid}>
                      <View style={styles.gridItemHalf}>
                        <Text style={styles.inputLabel}>HOUR (0-23)</Text>
                        <TextInput placeholder="14" value={hour} onChangeText={setHour} keyboardType="numeric" style={styles.inputField} maxLength={2} />
                      </View>
                      <View style={styles.gridItemHalf}>
                        <Text style={styles.inputLabel}>MINUTE</Text>
                        <TextInput placeholder="30" value={minute} onChangeText={setMinute} keyboardType="numeric" style={styles.inputField} maxLength={2} />
                      </View>
                    </View>

                    <Text style={styles.sectionHeader}>LOCATION</Text>
                    <Text style={styles.inputLabel}>BIRTH PLACE</Text>
                    <TextInput 
                      placeholder="SEARCH CITY, COUNTRY..." 
                      value={birthPlace} 
                      onChangeText={handlePlaceChange} 
                      style={styles.inputField} 
                    />

                    {suggestions.length > 0 && (
                      <View style={styles.suggestionsContainer}>
                        {suggestions.map((item: any) => (
                          <TouchableOpacity
                            key={item.place_id}
                            style={styles.suggestionItem}
                            onPress={() => {
                              setBirthPlace(item.display_name);
                              setBirthCoordinates({ latitude: parseFloat(item.lat), longitude: parseFloat(item.lon) });
                              setSuggestions([]);
                            }}
                          >
                            <Text style={styles.suggestionText}>{item.display_name}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}

                    <TouchableOpacity 
                      style={styles.calculateButton} 
                      onPress={handleCompleteProfile} 
                      disabled={loading}
                    >
                      {loading ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <Text style={styles.buttonText}>CALCULATE MY CHART</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </PageWrapper>
          </View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  scrollContainer: { flexGrow: 1 },
  mainWrapper: {
    flex: 1,
    flexDirection: isMobile ? 'column' : 'row',
  },

  // Branding Section
  leftSection: { 
    flex: isMobile ? 0 : 1.2, 
    backgroundColor: '#050505', 
    justifyContent: isMobile ? 'center' : 'flex-end', 
    alignItems: isMobile ? 'center' : 'flex-start',
    paddingHorizontal: isMobile ? 20 : 60,
    paddingVertical: isMobile ? 50 : 60 
  },
  glowEffect: { 
    position: 'absolute', 
    width: isMobile ? 300 : 600, 
    height: isMobile ? 300 : 600, 
    borderRadius: isMobile ? 150 : 300, 
    backgroundColor: 'rgba(46, 16, 101, 0.12)', 
    top: '20%', 
    left: isMobile ? '10%' : '-10%' 
  },
  logoPosition: { 
    position: isMobile ? 'relative' : 'absolute', 
    top: isMobile ? 0 : 60, 
    left: isMobile ? 0 : 60,
    marginBottom: isMobile ? 15 : 0
  },
  logoRow: { flexDirection: 'row', alignItems: 'center' },
  logoIcon: { width: 35, height: 35, borderRadius: 18, tintColor: '#9333EA' },
  logoText: { color: '#fff', fontSize: 22, fontWeight: '800', marginLeft: 12 },
  welcomeText: { 
    color: '#E2E8F0', 
    fontSize: isMobile ? 45 : width * 0.07, 
    fontWeight: '900', 
    letterSpacing: -2,
    textAlign: isMobile ? 'center' : 'left'
  },
  welcomeContainer: { marginBottom: isMobile ? 0 : 20 },

  // Form Section
  rightSection: { 
    flex: isMobile ? 0 : 1, 
    justifyContent: 'center',
    paddingHorizontal: isMobile ? 15 : 0,
    paddingRight: isMobile ? 15 : 30,
    paddingBottom: isMobile ? 40 : 0
  },
  card: { 
    backgroundColor: '#cbd5e1', 
    borderRadius: isMobile ? 30 : 45, 
    width: '100%', 
    minHeight: isMobile ? 600 : height * 0.94, 
    shadowColor: '#000', 
    shadowOpacity: 0.2, 
    shadowRadius: 30, 
    elevation: 20, 
    overflow: 'hidden' 
  },
  cardContent: { padding: isMobile ? 25 : 50 },
  cardTitle: { 
    fontSize: isMobile ? 32 : 38, 
    fontWeight: '900', 
    color: '#0f172a', 
    marginBottom: 10,
    textAlign: isMobile ? 'center' : 'left'
  },
  subtitle: { 
    color: '#475569', 
    fontSize: 13, 
    marginBottom: 30, 
    lineHeight: 18,
    textAlign: isMobile ? 'center' : 'left'
  },
  sectionHeader: { 
    fontSize: 10, 
    fontWeight: '900', 
    color: '#94a3b8', 
    letterSpacing: 2, 
    borderBottomWidth: 1, 
    borderBottomColor: '#94a3b8', 
    paddingBottom: 5, 
    marginTop: 25, 
    marginBottom: 15 
  },
  grid: { flexDirection: 'row', gap: 10 },
  gridItem: { flex: 1 },
  gridItemHalf: { flex: 1 },
  form: { width: '100%' },
  inputLabel: { fontSize: 11, fontWeight: '900', color: '#334155', marginBottom: 8, marginTop: 5, letterSpacing: 1 },
  inputField: { backgroundColor: '#f1f5f9', borderRadius: 15, padding: isMobile ? 14 : 16, fontSize: 14, color: '#0f172a', borderWidth: 1, borderColor: '#e2e8f0' },
  suggestionsContainer: { backgroundColor: '#fff', borderRadius: 15, marginTop: 5, maxHeight: 150, borderWidth: 1, borderColor: '#e2e8f0' },
  suggestionItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  suggestionText: { fontSize: 14, color: '#0f172a' },
  calculateButton: { backgroundColor: '#2e1065', borderRadius: 35, padding: 18, alignItems: 'center', marginTop: 30 },
  buttonText: { color: '#fff', fontSize: 14, fontWeight: '900', letterSpacing: 1 },
  errorBox: { backgroundColor: '#fecaca', padding: 12, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#ef4444' },
  errorText: { color: '#b91c1c', fontSize: 10, fontWeight: '900', textAlign: 'center', letterSpacing: 1 }
});

export default Onboarding;
