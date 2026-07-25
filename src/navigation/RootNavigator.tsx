import React, { useMemo } from 'react';
import { Text } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from '../screens/DashboardScreen';
import SeriesListScreen from '../screens/SeriesListScreen';
import SeriesDetailScreen from '../screens/SeriesDetailScreen';
import WishlistScreen from '../screens/WishlistScreen';
import { SERIES_CATALOG } from '../data/series';
import { colors } from '../theme/theme';
import type { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.card,
    border: colors.border,
    primary: colors.primary,
    text: colors.text,
  },
};

const TAB_ICONS: Record<keyof TabParamList, string> = {
  Dashboard: '🏠',
  SeriesList: '📦',
  Wishlist: '♥',
};

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarIcon: ({ color }) => (
          <Text style={{ fontSize: 18, color }}>{TAB_ICONS[route.name]}</Text>
        ),
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="SeriesList" component={SeriesListScreen} options={{ title: 'Series' }} />
      <Tab.Screen name="Wishlist" component={WishlistScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const seriesTitleById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const series of SERIES_CATALOG) map[series.id] = series.name;
    return map;
  }, []);

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.text,
          headerShadowVisible: true,
        }}
      >
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="SeriesDetail"
          component={SeriesDetailScreen}
          options={({ route }) => ({ title: seriesTitleById[route.params.seriesId] ?? 'Series' })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
