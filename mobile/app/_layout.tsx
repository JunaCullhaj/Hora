import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

// Custom Hooks & Context
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider } from '@/src/contexts/AuthContext';

// This ensures that the deep linking starts at the (tabs) group
export const unstable_settings = {
  initialRouteName: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack
          screenOptions={{
            // Common header styles for your dark theme
            headerStyle: {
              backgroundColor: '#050505',
            },
            headerTintColor: '#ffffff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            contentStyle: {
              backgroundColor: '#050505', // Fixes "white flash" on Web/Android
            },
          }}
        >
          {/* Main Tab Navigation */}
          <Stack.Screen 
            name="(tabs)" 
            options={{ headerShown: false }} 
          />

          {/* New Profile Route */}
          <Stack.Screen 
            name="Profile" 
            options={{ 
              title: 'Your Profile',
              headerBackTitle: 'Back',
              headerShadowVisible: false,
            }} 
          />

          {/* New AI Chatbot Route */}
          <Stack.Screen 
            name="AIChatbot" 
            options={{ 
              title: 'AI Astrology Guide',
              headerRight: () => null, // Placeholder for future icons
            }} 
          />

          {/* Modal Route */}
          <Stack.Screen 
            name="modal" 
            options={{ 
              presentation: 'modal', 
              title: 'Settings' 
            }} 
          />
        </Stack>
        
        <StatusBar style="auto" />
      </ThemeProvider>
    </AuthProvider>
  );
}