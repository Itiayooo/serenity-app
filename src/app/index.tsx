import { ScrollView, Pressable, Text, StyleSheet } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useAuth } from '@/lib/auth';
import Hero from '@/components/landing/Hero';
import WelcomeSection from '@/components/landing/WelcomeSection';
import RoomsShowcase from '@/components/landing/RoomShowcase';
import TestimonialsShowcase from '@/components/landing/TestimonialShowcase'
import Footer from '@/components/landing/Footer';

export default function Home() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Grand Azure',
          headerRight: () =>
            authLoading ? null : user ? (
              <Pressable onPress={() => router.push('/profile')}>
                <Text style={styles.headerLink}>Account</Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => router.push('/login')}>
                <Text style={styles.headerLink}>Log in</Text>
              </Pressable>
            ),
        }}
      />
      <ScrollView>
        <Hero />
        <WelcomeSection />
        <RoomsShowcase />
        <TestimonialsShowcase />
        <Footer />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  headerLink: { color: '#8C6D46', fontWeight: '600', fontSize: 16 },
});