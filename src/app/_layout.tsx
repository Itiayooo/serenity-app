import { Stack } from 'expo-router';
import { PaystackProvider } from 'react-native-paystack-webview';
import { AuthProvider } from '@/lib/auth';

export default function RootLayout() {
  return (
    <AuthProvider>
      <PaystackProvider
        publicKey={process.env.EXPO_PUBLIC_PAYSTACK_KEY ?? ''}
        currency="NGN"
      >
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: '#F8F6F2' },
            headerTintColor: '#1C2024',
            contentStyle: { backgroundColor: '#F8F6F2' },
          }}
        />
      </PaystackProvider>
    </AuthProvider>
  );
}