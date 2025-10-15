import * as React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import LiveScoringScreen from '../screens/LiveScoringScreen';
import ExportScreen from '../screens/ExportScreen';
import { useStore } from '../state/store';

export type ContestTabParamList = {
  LiveScoring: undefined;
  Export: undefined;
};

const Tab = createBottomTabNavigator<ContestTabParamList>();

export default function ContestTabs() {
  const navigation = useNavigation();
  const contest = useStore((s) => s.contests.find((c) => c.id === s.activeContestId));

  React.useLayoutEffect(() => {
    if (contest) {
      const roundLabel = contest.round === 'prelim' ? 'Prelim' : 'Final';
      navigation.setOptions({ title: `${contest.name} — ${roundLabel}` });
    } else {
      navigation.setOptions({ title: 'Contest' });
    }
  }, [contest, navigation]);

  return (
    <Tab.Navigator screenOptions={{ headerTitleAlign: 'center' }}>
      <Tab.Screen name="LiveScoring" component={LiveScoringScreen} options={{ title: 'Live Scoring' }} />
      <Tab.Screen name="Export" component={ExportScreen} />
    </Tab.Navigator>
  );
}
