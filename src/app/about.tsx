import { View, ScrollView } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Navbar from '@/components/Navbar';
import PageHero from '@/components/PageHero';
import AboutSection from '@/components/about/AboutSection';
import Footer from '@/components/landing/Footer';

export default function About() {
    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="light" />
            <ScrollView>
                <PageHero
                    source={require('../../assets/images/about-hero.jpg')}
                    title="More than a hotel, a place to belong"
                    description="Our story is built on connection, comfort, and exceptional service"
                />
                <AboutSection />
                <Footer />
            </ScrollView>
            <Navbar />
        </View>
    );
}