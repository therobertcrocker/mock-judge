import * as React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ContestTabs from './ContestTabs';

export type RootStackParamList = {
  Home: undefined;
  Contest: undefined; // hosts the bottom tabs
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'mock-judge' }}
      />
      <Stack.Screen
        name="Contest"
        component={ContestTabs}
        // show a normal header with a back arrow to Home
        options={{ title: 'Contest' }}
      />
    </Stack.Navigator>
  );
}
