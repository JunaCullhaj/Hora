import { Tabs } from 'expo-router';
import React from 'react';
import { View, StyleSheet, SafeAreaView, Platform, Dimensions } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { height: screenHeight } = Dimensions.get('window');

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? 'dark' : 'light';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: Colors[theme].tint,
            headerShown: false,
            tabBarButton: HapticTab,
            tabBarStyle: {
              display: 'none',
            }
          }}>
          <Tabs.Screen
            name="index"
            options={{
              title: 'Home',
              tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
            }}
          />
          <Tabs.Screen
            name="explore"
            options={{
              title: 'Explore',
              tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
            }}
          />
        </Tabs>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  content: {
    flex: 1,
  },
  scrollView: { 
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1, 
    minHeight: Platform.OS === 'web' ? '100%' : screenHeight, 
    paddingBottom: 0, 
  },
  childrenWrapper: {
    flex: 1,
  },
});