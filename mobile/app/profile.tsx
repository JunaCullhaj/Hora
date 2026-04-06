import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Animated,
  Dimensions,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { Stack } from 'expo-router';
import { User, Edit3, Check, LogOut, Trash2, MapPin, Calendar, Clock } from 'lucide-react-native';
import { useAuth } from '../src/contexts/AuthContext';
import { authAPI, astroAPI } from '../src/services/api';

// Components
import Navbar from '@/src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const Profile = () => {
  const { user, logout, loading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const scrollY = useRef(new Animated.Value(0)).current;

  // Astro Signs
  const [sunSign, setSunSign] = useState('');
  const [moonSign, setMoonSign] = useState('');
  const [ascendant, setAscendant] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    birthday: '',
    birthTime: '',
    birthPlace: '',
    latitude: 0,
    longitude: 0
  });

  // --- Data Loading Logic ---
  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.name || '',
        email: user.email || '',
        birthday: user.birth?.date ? `${user.birth.year}-${String(user.birth.month).padStart(2, '0')}-${String(user.birth.date).padStart(2, '0')}` : '',
        birthTime: user.birth?.hour ? `${String(user.birth.hour).padStart(2, '0')}:${String(user.birth.minute || 0).padStart(2, '0')}` : '',
        birthPlace: user.birth?.place || '',
        latitude: user.birth?.latitude || 0,
        longitude: user.birth?.longitude || 0,
      });

      if (user.birth?.date) fetchAstroData();
    }
  }, [user]);

  const fetchAstroData = async () => {
    try {
      setLoading(true);
      const response = await astroAPI.getNatal({
        date: user!.birth!.date,
        month: user!.birth!.month,
        year: user!.birth!.year,
        hour: user!.birth!.hour || 0,
        minute: user!.birth!.minute || 0,
        latitude: user!.birth!.latitude || 0,
        longitude: user!.birth!.longitude || 0,
        timezone: user!.birth!.timezone || 0
      });

      if (response.data) {
        const astroData = response.data;
        setSunSign(astroData.sunSign || 'Unknown');
        setMoonSign(astroData.moonSign || 'Unknown');
        setAscendant(astroData.ascendant || 'Unknown');
      }
    } catch (err) {
      setSunSign('N/A');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.birthday || !formData.birthTime) {
      setError('Birth info is mandatory for cosmic calculations');
      return;
    }

    setLoading(true);
    try {
      const [year, month, dateVal] = formData.birthday.split('-').map(Number);
      const [hour, minute] = formData.birthTime.split(':').map(Number);

      const updateData = {
        name: formData.fullName,
        email: formData.email,
        birth: {
          date: dateVal, month, year, hour, minute,
          place: formData.birthPlace,
          latitude: formData.latitude,
          longitude: formData.longitude,
          timezone: Math.round(formData.longitude / 15)
        }
      };

      // Update profile in database
      await authAPI.updateProfile(updateData);

      // Recalculate astrology data with new birth info
      const response = await astroAPI.getNatal({
        date: dateVal,
        month: month,
        year: year,
        hour: hour,
        minute: minute,
        latitude: formData.latitude,
        longitude: formData.longitude,
        timezone: Math.round(formData.longitude / 15)
      });

      // Update astrology signs if calculation succeeded
      if (response.data) {
        setSunSign(response.data.sunSign || 'Unknown');
        setMoonSign(response.data.moonSign || 'Unknown');
        setAscendant(response.data.ascendant || 'Unknown');
      }

      setIsEditing(false);
      Alert.alert('Cosmic Update', 'Your records have been updated in the stars.');
    } catch (err: any) {
      setError(err.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert('Delete Account', 'This action is permanent. Proceed?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <View style={styles.mainContainer}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />
      <Navbar scrollY={scrollY} />

      <PageWrapper>
        <Animated.ScrollView 
          contentContainerStyle={styles.scrollContent}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
        >
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
            style={{ flex: 1 }}
          >
            <View style={styles.card}>
              <Text style={styles.title}>Cosmic Identity</Text>
              <Text style={styles.subtitle}>Welcome, {formData.fullName || 'Seeker'}</Text>

              {/* Astro Signs Display - Stacks on Mobile */}
              {!isEditing && (
                <View style={styles.astroContainer}>
                  <SignBox label="Sun" sign={sunSign} />
                  <SignBox label="Moon" sign={moonSign} />
                  <SignBox label="Rising" sign={ascendant} />
                </View>
              )}

              {/* Form Fields */}
              <View style={styles.form}>
                <InputField 
                  label="Full Name" 
                  value={formData.fullName} 
                  editable={isEditing} 
                  onChange={(v: string) => setFormData({...formData, fullName: v})} 
                  icon={<User size={16} color="#a855f7" />} 
                />
                
                <InputField 
                  label="Email Address" 
                  value={formData.email} 
                  editable={false} 
                  icon={<User size={16} color="rgba(255,255,255,0.3)" />} 
                />

                <View style={styles.inputRow}>
                  <InputField 
                    label="Birth Date" 
                    value={formData.birthday} 
                    editable={isEditing} 
                    placeholder="YYYY-MM-DD"
                    onChange={(v: string) => setFormData({...formData, birthday: v})} 
                    icon={<Calendar size={16} color="#a855f7" />} 
                    style={{ flex: isMobile ? 0 : 1 }} 
                  />
                  
                  <InputField 
                    label="Birth Time" 
                    value={formData.birthTime} 
                    editable={isEditing} 
                    placeholder="HH:MM"
                    onChange={(v: string) => setFormData({...formData, birthTime: v})} 
                    icon={<Clock size={16} color="#a855f7" />} 
                    style={{ flex: isMobile ? 0 : 1 }} 
                  />
                </View>

                <InputField 
                  label="Birth Place" 
                  value={formData.birthPlace} 
                  editable={isEditing}
                  onChange={(v: string) => setFormData({...formData, birthPlace: v})} 
                  icon={<MapPin size={16} color="#a855f7" />} 
                />
              </View>

              {/* Action Buttons */}
              <View style={styles.actions}>
                {!isEditing ? (
                  <>
                    <TouchableOpacity style={styles.editBtn} onPress={() => setIsEditing(true)}>
                      <Edit3 size={18} color="white" />
                      <Text style={styles.btnText}>Edit Profile</Text>
                    </TouchableOpacity>
                    
                    <View style={styles.actionRow}>
                      <TouchableOpacity style={styles.outlineBtn} onPress={logout}>
                        <LogOut size={18} color="#ef4444" />
                        <Text style={[styles.btnText, { color: '#ef4444' }]}>Logout</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.outlineBtn, { flex: 0, width: 60 }]} onPress={handleDeleteAccount}>
                        <Trash2 size={18} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                      {loading ? <ActivityIndicator color="white" /> : <><Check size={18} color="white" /><Text style={styles.btnText}>Save</Text></>}
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsEditing(false)}>
                      <Text style={[styles.btnText, { color: 'rgba(255,255,255,0.6)' }]}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </KeyboardAvoidingView>
        </Animated.ScrollView>
      </PageWrapper>
    </View>
  );
};

// --- Helpers ---
const SignBox = ({ label, sign }: any) => (
  <View style={styles.signBox}>
    <Text style={styles.signLabel}>{label}</Text>
    <Text style={styles.signValue}>{sign || '...'}</Text>
  </View>
);

const InputField = ({ label, value, editable, onChange, icon, style, placeholder }: any) => (
  <View style={[styles.inputGroup, style]}>
    <Text style={styles.inputLabel}>{label}</Text>
    <View style={[styles.inputContainer, !editable && styles.disabledInput]}>
      {icon}
      <TextInput 
        style={styles.input} 
        value={value} 
        onChangeText={onChange} 
        editable={editable}
        placeholder={placeholder}
        placeholderTextColor="rgba(255,255,255,0.2)"
        selectionColor="#a855f7"
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  mainContainer: { 
    flex: 1, 
    backgroundColor: '#050505'
  },
  scrollContent: { 
    backgroundColor: '#050505',
    paddingHorizontal: isMobile ? '8%' : '25%', 
    paddingTop: Platform.OS === 'ios' ? (isMobile ? 100 : 140) : 100, 
    paddingBottom: 100 
  },
  
  card: { 
    backgroundColor: 'rgba(255,255,255,0.02)', 
    borderRadius: isMobile ? 24 : 32, 
    padding: isMobile ? 20 : 32, 
    borderColor: 'rgba(255,255,255,0.08)', 
    borderWidth: 1,
    alignItems: 'center' // Vertically align items
  },
  title: { 
    fontSize: isMobile ? 26 : 32, 
    fontWeight: 'bold', 
    color: 'white', 
    textAlign: 'center', 
    letterSpacing: -0.5 
  },
  subtitle: { 
    color: 'rgba(255,255,255,0.4)', 
    textAlign: 'center', 
    marginTop: 8, 
    marginBottom: 32, 
    fontSize: isMobile ? 14 : 16 
  },

  astroContainer: { 
    flexDirection: isMobile ? 'column' : 'row', 
    width: '100%',
    gap: isMobile ? 20 : 0,
    justifyContent: 'space-between', 
    backgroundColor: 'rgba(168, 85, 247, 0.08)', 
    borderRadius: 24, 
    padding: 20, 
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.15)'
  },
  signBox: { alignItems: 'center', flex: isMobile ? 0 : 1 },
  signLabel: { fontSize: 10, color: '#a855f7', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5 },
  signValue: { color: 'white', fontSize: isMobile ? 16 : 18, fontWeight: '700', marginTop: 6 },

  form: { gap: 20, width: '100%' },
  inputGroup: { gap: 8 },
  inputLabel: { fontSize: 9, color: 'rgba(255,255,255,0.3)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2 },
  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.03)', 
    borderRadius: 16, 
    paddingHorizontal: 16, 
    height: isMobile ? 50 : 56,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  input: { flex: 1, marginLeft: 12, fontSize: 14, color: 'white' },
  disabledInput: { opacity: 0.4 },
  inputRow: { 
    flexDirection: isMobile ? 'column' : 'row', 
    gap: isMobile ? 20 : 12 
  },

  actions: { marginTop: 40, gap: 12, width: '100%' },
  editBtn: { 
    backgroundColor: '#9333ea', 
    height: 56, 
    borderRadius: 20, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 10,
  },
  saveBtn: { 
    flex: 2, 
    backgroundColor: '#16a34a', 
    height: 56, 
    borderRadius: 20, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 10 
  },
  cancelBtn: { 
    flex: 1, 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    height: 56, 
    borderRadius: 20, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  outlineBtn: { 
    flex: 1, 
    backgroundColor: 'rgba(239, 68, 68, 0.05)', 
    borderColor: 'rgba(239, 68, 68, 0.2)', 
    borderWidth: 1, 
    height: 56, 
    borderRadius: 20, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 10 
  },
  actionRow: { flexDirection: 'row', gap: 12 },
  btnText: { color: 'white', fontWeight: '700', fontSize: 15 }
});

export default Profile;