import { useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { PaystackProvider } from 'react-native-paystack-webview';
import { AuthProvider } from '@/lib/auth';
import SplashOverlay from '@/components/SplashOverlay';

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <AuthProvider>
      <PaystackProvider
        publicKey={process.env.EXPO_PUBLIC_PAYSTACK_KEY ?? ''}
        currency="NGN"
      >
        <View style={{ flex: 1 }}>
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: '#F8F6F2' },
              headerTintColor: '#1C2024',
              contentStyle: { backgroundColor: '#F8F6F2' },
            }}
          />
          {showSplash && <SplashOverlay onDone={() => setShowSplash(false)} />}
        </View>
      </PaystackProvider>
    </AuthProvider>
  );
}