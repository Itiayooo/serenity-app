import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#F8F6F2' },
        headerTintColor: '#1C2024',
        contentStyle: { backgroundColor: '#F8F6F2' },
      }}
    />
  );
}