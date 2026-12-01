import { Stack } from 'expo-router';
import { AuthProvider } from '@/lib/auth';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#F8F6F2' },
          headerTintColor: '#1C2024',
          contentStyle: { backgroundColor: '#F8F6F2' },
        }}
      />
    </AuthProvider>
  );
}