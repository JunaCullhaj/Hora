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
import { Stack, router } from 'expo-router';
import { User, Edit3, Check, LogOut, Trash2, MapPin, Calendar, Clock, X } from 'lucide-react-native';
import { useAuth } from '../src/contexts/AuthContext';
import { authAPI, astroAPI } from '../src/services/api';
import Navbar from '../src/components/Navbar';
import { PageWrapper } from '@/src/components/PageWrapper';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

/**
 * Cross-platform helpers — Alert.alert is a no-op on Expo Web
 */
const showAlert = (title: string, message: string) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const showConfirm = (title: string, message: string, onConfirm: () => void) => {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
  } else {
    Alert.alert(
      title,
      message,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete Permanently', style: 'destructive', onPress: onConfirm },
      ],
      { cancelable: true },
    );
  }
};

const Profile = () => {
  const { user, logout: authLogout } = useAuth();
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

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.name || '',
        email: user.email || '',
        birthday: user.birth?.date ? `${user.birth.year}-${String(user.birth.month).padStart(2, '0')}-${String(user.birth.date).padStart(2, '0')}` : '',
        birthTime: user.birth?.hour !== undefined ? `${String(user.birth.hour).padStart(2, '0')}:${String(user.birth.minute || 0).padStart(2, '0')}` : '',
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
        timezone: user!.birth?.timezone || Math.round((user!.birth?.longitude || 0) / 15)
      });

      if (response.data) {
        setSunSign(response.data.sunSign || 'Unknown');
        setMoonSign(response.data.moonSign || 'Unknown');
        setAscendant(response.data.ascendant || 'Unknown');
      }
    } catch (err) {
      console.error("Astro Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await authLogout();
    router.replace('/login');
  };

  const handleDeleteAccount = () => {
    showConfirm(
      'Permanent Action',
      'Are you sure you want to delete your cosmic identity? This cannot be undone.',
      async () => {
        setLoading(true);
        try {
          await authAPI.deleteProfile();
          await authLogout();
          router.replace('/login');
        } catch (err: any) {
          console.error("Deletion API Error:", err);
          showAlert('Error', err.message || 'Failed to delete account.');
        } finally {
          setLoading(false);
        }
      },
    );
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const [year, month, dateVal] = formData.birthday.split('-').map(Number);
      const [hour, minute] = formData.birthTime.split(':').map(Number);

      const updateData = {
        name: formData.fullName,
        birth: {
          date: dateVal, month, year, hour, minute,
          place: formData.birthPlace,
          latitude: formData.latitude,
          longitude: formData.longitude,
          timezone: Math.round(formData.longitude / 15)
        }
      };

      await authAPI.updateProfile(updateData);
      await fetchAstroData();
      setIsEditing(false);
      showAlert('Cosmos Updated', 'Your profile is now aligned with the current stars.');
    } catch (err: any) {
      setError(err.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.mainContainer}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />
      <Navbar scrollY={scrollY} />

      <PageWrapper>
        <Animated.ScrollView
          contentContainerStyle={styles.scrollContent}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
          >
            <View style={styles.card}>
              <Text style={styles.title}>Cosmic Identity</Text>
              <Text style={styles.subtitle}>Welcome back, {formData.fullName || 'Seeker'}</Text>

              {!isEditing && (
                <View style={styles.astroContainer}>
                  <SignBox label="Sun" sign={sunSign} />
                  <SignBox label="Moon" sign={moonSign} />
                  <SignBox label="Rising" sign={ascendant} />
                </View>
              )}

              <View style={styles.form}>
                <InputField
                  label="Display Name"
                  value={formData.fullName}
                  editable={isEditing}
                  onChange={(v: string) => setFormData({ ...formData, fullName: v })}
                  icon={<User size={16} color="#a855f7" />}
                />

                <InputField
                  label="Email Address"
                  value={formData.email}
                  editable={false}
                  icon={<User size={16} color="rgba(255,255,255,0.2)" />}
                />

                <View style={styles.inputRow}>
                  <InputField
                    label="Birth Date"
                    value={formData.birthday}
                    editable={isEditing}
                    placeholder="YYYY-MM-DD"
                    onChange={(v: string) => setFormData({ ...formData, birthday: v })}
                    icon={<Calendar size={16} color="#a855f7" />}
                    style={{ flex: isMobile ? 0 : 1 }}
                  />
                  <InputField
                    label="Birth Time"
                    value={formData.birthTime}
                    editable={isEditing}
                    placeholder="HH:MM"
                    onChange={(v: string) => setFormData({ ...formData, birthTime: v })}
                    icon={<Clock size={16} color="#a855f7" />}
                    style={{ flex: isMobile ? 0 : 1 }}
                  />
                </View>

                <InputField
                  label="Birth Place"
                  value={formData.birthPlace}
                  editable={isEditing}
                  onChange={(v: string) => setFormData({ ...formData, birthPlace: v })}
                  icon={<MapPin size={16} color="#a855f7" />}
                />
              </View>

              <View style={styles.actions}>
                {!isEditing ? (
                  <>
                    <TouchableOpacity style={styles.editBtn} onPress={() => setIsEditing(true)} activeOpacity={0.7}>
                      <Edit3 size={18} color="white" />
                      <Text style={styles.btnText}>Edit Cosmic Data</Text>
                    </TouchableOpacity>

                    <View style={styles.actionRow}>
                      <TouchableOpacity style={styles.outlineBtn} onPress={handleLogout} activeOpacity={0.7}>
                        <LogOut size={18} color="#ef4444" />
                        <Text style={[styles.btnText, { color: '#ef4444' }]}>Logout</Text>
                      </TouchableOpacity>

                      {/* ✅ FIX: Removed disabled={loading} — it was blocking the tap before Alert could fire */}
                      <TouchableOpacity
                        style={[styles.outlineBtn, { borderColor: 'rgba(239, 68, 68, 0.4)' }]}
                        onPress={handleDeleteAccount}
                        activeOpacity={0.7}
                      >
                        {loading
                          ? <ActivityIndicator color="#ef4444" size="small" />
                          : <><Trash2 size={18} color="#ef4444" /><Text style={[styles.btnText, { color: '#ef4444' }]}>Delete</Text></>
                        }
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                      {loading
                        ? <ActivityIndicator color="white" />
                        : <><Check size={18} color="white" /><Text style={styles.btnText}>Save Changes</Text></>
                      }
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsEditing(false)}>
                      <X size={18} color="rgba(255,255,255,0.6)" />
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
  mainContainer: { flex: 1, backgroundColor: '#050505' },
  scrollContent: {
    paddingHorizontal: isMobile ? '6%' : '20%',
    paddingTop: isMobile ? 100 : 140,
    paddingBottom: 100
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 32,
    padding: isMobile ? 24 : 40,
    borderColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    alignItems: 'center'
  },
  title: { fontSize: isMobile ? 28 : 36, fontWeight: '900', color: 'white', letterSpacing: -1 },
  subtitle: { color: 'rgba(255,255,255,0.4)', marginTop: 8, marginBottom: 32, fontSize: 16 },
  astroContainer: {
    flexDirection: isMobile ? 'column' : 'row',
    width: '100%',
    gap: isMobile ? 20 : 0,
    backgroundColor: 'rgba(168, 85, 247, 0.05)',
    borderRadius: 24,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.1)'
  },
  signBox: { alignItems: 'center', flex: 1 },
  signLabel: { fontSize: 10, color: '#a855f7', fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 },
  signValue: { color: 'white', fontSize: 20, fontWeight: '800', marginTop: 4 },
  form: { gap: 24, width: '100%' },
  inputGroup: { gap: 8 },
  inputLabel: { fontSize: 10, color: 'rgba(255,255,255,0.3)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.5 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 18,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  input: { flex: 1, marginLeft: 12, fontSize: 15, color: 'white' },
  disabledInput: { opacity: 0.5 },
  inputRow: { flexDirection: isMobile ? 'column' : 'row', gap: 16 },
  actions: { marginTop: 40, gap: 12, width: '100%' },
  actionRow: { flexDirection: 'row', gap: 12, width: '100%' },
  editBtn: {
    backgroundColor: '#9333ea',
    height: 60,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%'
  },
  saveBtn: {
    flex: 2,
    backgroundColor: '#16a34a',
    height: 60,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    height: 60,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  outlineBtn: {
    flex: 1,
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
    borderColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    height: 60,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10
  },
  btnText: { color: 'white', fontWeight: '800', fontSize: 15 }
});

export default Profile;