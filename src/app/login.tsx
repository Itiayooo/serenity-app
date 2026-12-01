import { useState } from 'react';
import {
    View, Text, Image, Pressable, ScrollView, ActivityIndicator, Linking,
    KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/lib/auth';
import AuthField from '@/components/auth-field';

export default function Login() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function onLogin() {
        setError('');
        if (!email.trim() || !password) return setError('Enter your email and password');
        setLoading(true);
        try {
            await login(email.trim(), password);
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

                    <Text style={styles.title}>Welcome to The Grand Azure</Text>
                    <Text style={styles.subtitle}>Sign into your account</Text>

                    {error ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    ) : null}

                    <View style={{ gap: 18 }}>
                        <AuthField
                            label="Email"
                            placeholder="Enter your email"
                            autoCapitalize="none"
                            keyboardType="email-address"
                            value={email}
                            onChangeText={setEmail}
                        />
                        <AuthField
                            label="Password"
                            placeholder="Enter your password"
                            password
                            filled
                            value={password}
                            onChangeText={setPassword}
                        />

                        <Pressable
                            style={{ alignSelf: 'flex-end' }}
                            onPress={() => Linking.openURL('https://grandazure.vercel.app/forgot-password')}
                        >
                            <Text style={styles.forgot}>Forgot Password?</Text>
                        </Pressable>

                        <Pressable style={[styles.button, loading && { opacity: 0.5 }]} onPress={onLogin} disabled={loading}>
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.buttonText}>Log In</Text>
                            )}
                        </Pressable>
                    </View>
                </View>

                <Pressable onPress={() => router.replace('/register')} style={{ marginTop: 32 }}>
                    <Text style={styles.bottom}>
                        Don't have an account? <Text style={styles.bottomLink}>Sign Up</Text>
                    </Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    body: { flexGrow: 1, justifyContent: 'space-between', paddingHorizontal: 32 },
    logo: { width: 128, height: 48, marginBottom: 40, alignSelf: 'flex-start' },
    title: { fontSize: 28, fontWeight: '500', color: '#1A1A1A', marginBottom: 4 },
    subtitle: { fontSize: 14, color: '#737373', fontWeight: '300', marginBottom: 28 },
    errorBox: {
        backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA',
        borderRadius: 8, padding: 12, marginBottom: 16,
    },
    errorText: { color: '#DC2626', fontSize: 12 },
    forgot: { color: '#737373', fontSize: 12 },
    button: { backgroundColor: '#8C6D3B', borderRadius: 999, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
    buttonText: { color: '#fff', fontSize: 14, fontWeight: '500' },
    bottom: { fontSize: 12, color: '#737373' },
    bottomLink: { color: '#8C6D3B', fontWeight: '600' },
});