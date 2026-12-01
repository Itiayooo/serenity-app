import { useState } from 'react';
import {
    View, Text, Image, Pressable, ScrollView, ActivityIndicator,
    KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/lib/auth';
import AuthField from '@/components/auth-field';

export default function Register() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { register } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function onRegister() {
        setError('');
        if (name.trim().split(/\s+/).filter(Boolean).length < 2)
            return setError('Please enter your full name (at least first and last name).');
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email');
        if (password.length < 6) return setError('Password must be at least 6 characters');

        setLoading(true);
        try {
            await register({ name: name.trim(), email: email.trim(), phone: phone.trim(), password });
            router.replace('/');
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: '#F7F7F7' }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Stack.Screen options={{ headerShown: false }} />
            <ScrollView
                contentContainerStyle={[styles.body, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }]}
                keyboardShouldPersistTaps="handled"
            >
                <View>
                    <Pressable onPress={() => router.navigate('/')}>
                        <Image
                            source={require('../../assets/images/grandazure-logo.png')}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                    </Pressable>

                    <Text style={styles.title}>Create an Account</Text>
                    <Text style={styles.subtitle}>Join The Grand Azure experience</Text>

                    {error ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    ) : null}

                    <View style={{ gap: 16 }}>
                        <AuthField
                            label="Full Name"
                            placeholder="John Doe"
                            helper="Please enter at least two names (e.g., First Name and Last Name)"
                            value={name}
                            onChangeText={setName}
                        />
                        <AuthField
                            label="Email"
                            placeholder="john@example.com"
                            autoCapitalize="none"
                            keyboardType="email-address"
                            value={email}
                            onChangeText={setEmail}
                        />
                        <AuthField
                            label="Phone Number"
                            placeholder="+234 800 000 0000"
                            keyboardType="phone-pad"
                            value={phone}
                            onChangeText={setPhone}
                        />
                        <AuthField
                            label="Password"
                            placeholder="At least 6 characters"
                            password
                            filled
                            value={password}
                            onChangeText={setPassword}
                        />

                        <Pressable style={[styles.button, loading && { opacity: 0.5 }]} onPress={onRegister} disabled={loading}>
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.buttonText}>Sign Up</Text>
                            )}
                        </Pressable>
                    </View>
                </View>

                <Pressable onPress={() => router.replace('/login')} style={{ marginTop: 28 }}>
                    <Text style={styles.bottom}>
                        Already have an account? <Text style={styles.bottomLink}>Log In</Text>
                    </Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    body: { flexGrow: 1, justifyContent: 'space-between', paddingHorizontal: 32 },
    logo: { width: 128, height: 48, marginBottom: 28, alignSelf: 'flex-start' },
    title: { fontSize: 28, fontWeight: '500', color: '#1A1A1A', marginBottom: 4 },
    subtitle: { fontSize: 14, color: '#737373', fontWeight: '300', marginBottom: 22 },
    errorBox: {
        backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA',
        borderRadius: 8, padding: 12, marginBottom: 16,
    },
    errorText: { color: '#DC2626', fontSize: 12 },
    button: { backgroundColor: '#8C6D3B', borderRadius: 999, paddingVertical: 15, alignItems: 'center', marginTop: 6 },
    buttonText: { color: '#fff', fontSize: 14, fontWeight: '500' },
    bottom: { fontSize: 12, color: '#737373' },
    bottomLink: { color: '#8C6D3B', fontWeight: '600' },
});