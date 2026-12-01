import { useState } from 'react';
import {
    Text, TextInput, Pressable, ActivityIndicator, ScrollView, StyleSheet,
    KeyboardAvoidingView, Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useAuth } from '@/lib/auth';

export default function Register() {
    const router = useRouter();
    const { register } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function onRegister() {
        setError('');
        if (!name.trim()) return setError('Enter your full name');
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email');
        if (phone.replace(/\D/g, '').length < 7) return setError('Enter a valid phone number');
        if (password.length < 6) return setError('Password must be at least 6 characters');

        setLoading(true);
        try {
            await register({
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                password,
            });
            router.replace('/');
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Stack.Screen options={{ title: 'Create account' }} />
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <Text style={styles.title}>Create your account</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Full name"
                    placeholderTextColor="#8a8a8a"
                    value={name}
                    onChangeText={setName}
                />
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
                    placeholder="Phone"
                    placeholderTextColor="#8a8a8a"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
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

                <Pressable style={styles.button} onPress={onRegister} disabled={loading}>
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>Create account</Text>
                    )}
                </Pressable>

                <Pressable onPress={() => router.replace('/login')}>
                    <Text style={styles.link}>Already have an account? Log in</Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 12 },
    title: { fontSize: 28, fontWeight: '600', color: '#1C2024', marginBottom: 12 },
    input: {
        backgroundColor: '#EFECE6',
        borderRadius: 8,
        padding: 14,
        fontSize: 16,
        color: '#1C2024',
    },
    error: { color: '#b3261e' },
    button: { backgroundColor: '#8C6D46', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 4 },
    buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
    link: { color: '#8C6D46', textAlign: 'center', marginTop: 8, fontWeight: '600' },
});