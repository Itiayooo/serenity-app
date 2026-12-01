import { ScrollView, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Navbar from '@/components/Navbar';
import Hero from '@/components/landing/Hero';
import WelcomeSection from '@/components/landing/WelcomeSection';
import RoomsShowcase from '@/components/landing/RoomShowcase';
import TestimonialsShowcase from '@/components/landing/TestimonialShowcase';
import Footer from '@/components/landing/Footer';

export default function Home() {
  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />
      <ScrollView>
        <Hero />
        <WelcomeSection />
        <RoomsShowcase />
        <TestimonialsShowcase />
        <Footer />
      </ScrollView>
      <Navbar />
    </View>
  );
}