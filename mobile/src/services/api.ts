import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const getBaseURL = () => {
  if (Platform.OS === 'web') return 'http://localhost:5000';
  return `http://${process.env.EXPO_PUBLIC_API_IP || '172.20.10.3'}:5000`;
};

const API_BASE_URL = getBaseURL();

const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = await AsyncStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers as Record<string, string>,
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

const EXTERNAL_HOROSCOPE_BASE = 'https://freehoroscopeapi.com/api/v1';

const externalRequest = async (endpoint: string) => {
  const response = await fetch(`${EXTERNAL_HOROSCOPE_BASE}${endpoint}`);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Horoscope API error! status: ${response.status}`);
  }

  return response.json();
};

export const horoscopeAPI = {
  getDaily: (sign: string) => apiRequest(`/api/astro/horoscope/daily?sign=${encodeURIComponent(sign)}`),
  getWeekly: (sign: string) => apiRequest(`/api/astro/horoscope/weekly?sign=${encodeURIComponent(sign)}`),
  getMonthly: (sign: string) => apiRequest(`/api/astro/horoscope/monthly?sign=${encodeURIComponent(sign)}`),
};

export const authAPI = {
  register: (userData: any) => apiRequest('/api/users/register', {
    method: 'POST',
    body: JSON.stringify({
      name: userData.fullName,
      email: userData.email,
      password: userData.password
    }),
  }),
  login: (credentials: any) => apiRequest('/api/users/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  getCurrentUser: () => apiRequest('/api/users/me'),
  updateProfile: (profileData: any) => apiRequest('/api/users/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  }),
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

export const aiAPI = {
  // generateReading removed - not used
};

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

export default apiRequest;