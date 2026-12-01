
import { useState } from 'react';
import {
    View, Text, TextInput, Pressable, ActivityIndicator, StyleSheet,
    KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/lib/auth';

export default function Login() {
    const router = useRouter();
    const { login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function onLogin() {
        setError('');
        if (!email || !password) {
            setError('Enter your email and password');
            return;
        }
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
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Text style={styles.title}>Welcome back</Text>

            <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#8a8a8a"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
            />
            <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#8a8a8a"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable style={styles.button} onPress={onLogin} disabled={loading}>
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.buttonText}>Log in</Text>
                )}
            </Pressable>

            <Pressable onPress={() => router.replace('/register')}>
                <Text style={styles.link}>No account yet? Create one</Text>
            </Pressable>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
    title: { fontSize: 28, fontWeight: '600', color: '#1C2024', marginBottom: 12 },
    input: {
        backgroundColor: '#EFECE6',
        borderRadius: 8,
        padding: 14,
        fontSize: 16,
        color: '#1C2024',
    },
    error: { color: '#b3261e' },
    button: {
        backgroundColor: '#8C6D46',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 4,
    },
    buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
    link: { color: '#8C6D46', textAlign: 'center', marginTop: 8, fontWeight: '600' },
});
