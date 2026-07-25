import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CollectionProvider } from './src/store/CollectionContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <CollectionProvider>
        <RootNavigator />
        <StatusBar style="dark" />
      </CollectionProvider>
    </SafeAreaProvider>
  );
}
