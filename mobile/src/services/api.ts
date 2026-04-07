import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const getBaseURL = () => {
  if (Platform.OS === 'web') return 'http://localhost:5000';
  return `http://${process.env.EXPO_PUBLIC_API_IP || '172.20.10.3'}:5000`;
};

const API_BASE_URL = getBaseURL();

/**
 * Cross-platform token storage
 * - Web: localStorage (synchronous, survives page refresh)
 * - Native: AsyncStorage
 */
const tokenStorage = {
  get: async (): Promise<string | null> => {
    if (Platform.OS === 'web') return localStorage.getItem('token');
    return AsyncStorage.getItem('token');
  },
  set: async (token: string): Promise<void> => {
    if (Platform.OS === 'web') { localStorage.setItem('token', token); return; }
    await AsyncStorage.setItem('token', token);
  },
  remove: async (): Promise<void> => {
    if (Platform.OS === 'web') { localStorage.removeItem('token'); return; }
    await AsyncStorage.removeItem('token');
  },
};

/**
 * Core Request Handler
 */
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = await tokenStorage.get();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

/**
 * Auth API - Aligned with Backend Controller
 */
export const authAPI = {
  register: async (userData: any) => {
    const data = await apiRequest('/api/users/register', {
      method: 'POST',
      body: JSON.stringify({
        name: userData.fullName,
        email: userData.email,
        password: userData.password,
        birth: userData.birth,
      }),
    });
    if (data?.token) await tokenStorage.set(data.token);
    return data;
  },

  login: async (credentials: any) => {
    const data = await apiRequest('/api/users/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (data?.token) await tokenStorage.set(data.token);
    return data;
  },

  getCurrentUser: () => apiRequest('/api/users/me', {
    method: 'GET',
  }),

  updateProfile: (profileData: any) => apiRequest('/api/users/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  }),

  deleteProfile: () => apiRequest('/api/users/profile', {
    method: 'DELETE',
  }),
};

/**
 * Astrology & Horoscope APIs
 */
export const horoscopeAPI = {
  getDaily:   (sign: string) => apiRequest(`/api/astro/horoscope/daily?sign=${encodeURIComponent(sign)}`),
  getWeekly:  (sign: string) => apiRequest(`/api/astro/horoscope/weekly?sign=${encodeURIComponent(sign)}`),
  getMonthly: (sign: string) => apiRequest(`/api/astro/horoscope/monthly?sign=${encodeURIComponent(sign)}`),
};

export const astroAPI = {
  getNatal: (data: any) => apiRequest('/api/astro/natal', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getAstrocartography: (data: any) => apiRequest('/api/astro/astrocartography', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  post: (endpoint: string, data: any) => apiRequest(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

/**
 * Systems & Analysis APIs
 */
export const destinyAPI = {
  calculateDestinyMatrix: (data: { name: string; birthDateISO: string }) =>
    apiRequest('/api/destiny/matrix', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

export const hdAPI = {
  generateHumanDesign: (data: any) => apiRequest('/api/hd/design', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

export { tokenStorage };
export default apiRequest;