import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { Redirect, Stack, useRouter } from 'expo-router';
import { useAuth } from '@/lib/auth';

export default function Profile() {
    const router = useRouter();
    const { user, loading, logout } = useAuth();

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#8C6D46" />
            </View>
        );
    }

    if (!user) return <Redirect href="/login" />;

    async function onLogout() {
        router.replace('/');
        await logout();
    }

    return (
        <>
            <Stack.Screen options={{ title: 'Account' }} />
            <View style={styles.body}>
                <View style={styles.card}>
                    <Text style={styles.name}>{user.name}</Text>
                    <Text style={styles.meta}>{user.email}</Text>
                    {user.phone ? <Text style={styles.meta}>{user.phone}</Text> : null}
                </View>

                <Pressable style={styles.button} onPress={() => router.push('/bookings')}>
                    <Text style={styles.buttonText}>My bookings</Text>
                </Pressable>

                <Pressable style={styles.outline} onPress={onLogout}>
                    <Text style={styles.outlineText}>Log out</Text>
                </Pressable>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    body: { padding: 16, gap: 12 },
    card: { backgroundColor: '#EFECE6', borderRadius: 12, padding: 16, gap: 4 },
    name: { fontSize: 20, fontWeight: '600', color: '#1C2024' },
    meta: { color: '#5a5a5a' },
    button: { backgroundColor: '#8C6D46', padding: 14, borderRadius: 8, alignItems: 'center' },
    buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
    outline: { borderWidth: 1, borderColor: '#b3261e', padding: 14, borderRadius: 8, alignItems: 'center' },
    outlineText: { color: '#b3261e', fontWeight: '600', fontSize: 16 },
});