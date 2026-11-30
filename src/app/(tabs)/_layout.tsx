import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerStyle: { backgroundColor: '#f5f7fb' }, headerShadowVisible: false, tabBarActiveTintColor: '#6750a4' }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarLabel: 'Home' }} />
      <Tabs.Screen name="favorites" options={{ title: 'Favorites', tabBarLabel: 'Favorites' }} />
    </Tabs>
  );
}
