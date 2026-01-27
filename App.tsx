/**
 * ClarityDesk - React Native App
 * Using Controller Architecture Pattern (add-property pattern)
 *
 * @format
 */

import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { HomeView } from './src/views/HomeView';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <HomeView />
    </SafeAreaProvider>
  );
}

export default App;
