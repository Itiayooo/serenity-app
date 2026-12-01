import { useCallback, useEffect, useState } from 'react';
import {
    View, Text, FlatList, Pressable, ActivityIndicator, RefreshControl,
    Alert, StyleSheet,
} from 'react-native';
import { Redirect, Stack } from 'expo-router';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Booking, naira, fmtDate, nightsBetween } from '@/lib/types';

const STATUS_COLORS: Record<string, string> = {
    confirmed: '#2e7d32',
    'checked-in': '#1565c0',
    'checked-out': '#6b6b6b',
    pending: '#b26a00',
    cancelled: '#b3261e',
    'no-show': '#b3261e',
};

export default function Bookings() {
    const { user, loading: authLoading } = useAuth();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [cancellingId, setCancellingId] = useState<string | null>(null);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        setError('');
        try {
            const data: any = await api('/bookings/my');
            setBookings(Array.isArray(data) ? data : data.bookings ?? []);
        } catch (e: any) {
            setError(e.message);
        }
    }, []);

    useEffect(() => {
        if (!user) return;
        load().finally(() => setLoading(false));
    }, [user, load]);

    async function onRefresh() {
        setRefreshing(true);
        await load();
        setRefreshing(false);
    }

    function confirmCancel(b: Booking) {
        Alert.alert('Cancel booking', 'Are you sure you want to cancel this booking?', [
            { text: 'Keep it', style: 'cancel' },
            {
                text: 'Cancel booking',
                style: 'destructive',
                onPress: async () => {
                    setCancellingId(b._id);
                    try {
                        await api(`/bookings/${b._id}/cancel`, { method: 'PATCH' });
                        await load();
                    } catch (e: any) {
                        Alert.alert('Could not cancel', e.message);
                    } finally {
                        setCancellingId(null);
                    }
                },
            },
        ]);
    }

    if (authLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#8C6D46" />
            </View>
        );
    }

    if (!user) return <Redirect href="/login" />;

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#8C6D46" />
            </View>
        );
    }

    return (
        <>
            <Stack.Screen options={{ title: 'My bookings' }} />
            {error && bookings.length === 0 ? (
                <View style={styles.center}>
                    <Text style={styles.error}>{error}</Text>
                    <Pressable style={styles.button} onPress={onRefresh}>
                        <Text style={styles.buttonText}>Try again</Text>
                    </Pressable>
                </View>
            ) : (
                <FlatList
                    data={bookings}
                    keyExtractor={(b) => b._id}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8C6D46" />
                    }
                    ListEmptyComponent={
                        <Text style={styles.empty}>You have no bookings yet.</Text>
                    }
                    renderItem={({ item: b }) => {
                        const canCancel = b.status === 'pending' || b.status === 'confirmed';
                        const nights = nightsBetween(b.checkIn, b.checkOut);
                        return (
                            <View style={styles.card}>
                                <View style={styles.row}>
                                    <Text style={styles.name}>{b.roomType?.name ?? 'Room'}</Text>
                                    <Text style={[styles.status, { color: STATUS_COLORS[b.status] ?? '#1C2024' }]}>
                                        {b.status}
                                    </Text>
                                </View>

                                <Text style={styles.meta}>
                                    {fmtDate(b.checkIn)} to {fmtDate(b.checkOut)} · {nights} night{nights === 1 ? '' : 's'}
                                </Text>
                                <Text style={styles.meta}>
                                    {b.guests} guest{b.guests === 1 ? '' : 's'}
                                    {b.physicalRoom ? ` · Room ${b.physicalRoom.roomNumber}` : ''}
                                </Text>
                                <Text style={styles.meta}>Booking ID: {b.paymentReference}</Text>
                                <Text style={styles.price}>{naira(b.totalPrice)}</Text>

                                {canCancel && (
                                    <Pressable
                                        style={styles.cancelButton}
                                        onPress={() => confirmCancel(b)}
                                        disabled={cancellingId === b._id}
                                    >
                                        {cancellingId === b._id ? (
                                            <ActivityIndicator color="#b3261e" />
                                        ) : (
                                            <Text style={styles.cancelText}>Cancel booking</Text>
                                        )}
                                    </Pressable>
                                )}
                            </View>
                        );
                    }}
                />
            )}
        </>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: 24 },
    error: { color: '#b3261e', textAlign: 'center' },
    empty: { textAlign: 'center', color: '#6b6b6b', marginTop: 40 },
    button: { backgroundColor: '#8C6D46', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
    buttonText: { color: '#fff', fontWeight: '600' },
    list: { padding: 16, gap: 12 },
    card: { backgroundColor: '#EFECE6', borderRadius: 12, padding: 14, gap: 4 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    name: { fontSize: 17, fontWeight: '600', color: '#1C2024', flexShrink: 1 },
    status: { fontWeight: '600', textTransform: 'capitalize' },
    meta: { color: '#5a5a5a' },
    price: { fontSize: 17, fontWeight: '700', color: '#8C6D46', marginTop: 6 },
    cancelButton: {
        borderWidth: 1, borderColor: '#b3261e', borderRadius: 8,
        padding: 10, alignItems: 'center', marginTop: 10,
    },
    cancelText: { color: '#b3261e', fontWeight: '600' },
});