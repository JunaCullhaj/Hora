const API_BASE_URL = 'http://localhost:5000'; // Adjust as needed

const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('token');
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

export const authAPI = {
  register: (userData: any) => apiRequest('/api/users/register', {
    method: 'POST',
    body: JSON.stringify(userData),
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
  generateReading: (data: any) => apiRequest('/api/ai/reading', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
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