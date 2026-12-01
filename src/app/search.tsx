import { useEffect, useState } from 'react';
import {
    View, Text, Image, FlatList, Pressable, ActivityIndicator, StyleSheet,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import DateField from '@/components/date-field';
import { api } from '@/lib/api';
import { Room, naira, toYMD, fromYMD, nightsBetween } from '@/lib/types';

const addDays = (ymd: string, n: number) => {
    const d = fromYMD(ymd);
    d.setDate(d.getDate() + n);
    return toYMD(d);
};

export default function Search() {
    const router = useRouter();
    const params = useLocalSearchParams<{
        checkIn?: string;
        checkOut?: string;
        guests?: string;
        auto?: string;
    }>();
    const today = toYMD(new Date());
    const [checkIn, setCheckIn] = useState(params.checkIn ?? today);
    const [checkOut, setCheckOut] = useState(params.checkOut ?? addDays(today, 1));
    const [guests, setGuests] = useState(Number(params.guests) || 1);
    const [rooms, setRooms] = useState<Room[] | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const nights = nightsBetween(checkIn, checkOut);

    useEffect(() => {
        if (params.auto) onSearch();
    }, []);

    function onCheckIn(v: string) {
        setCheckIn(v);
        if (nightsBetween(v, checkOut) < 1) setCheckOut(addDays(v, 1));
        setRooms(null);
    }

    function onCheckOut(v: string) {
        setCheckOut(v);
        setRooms(null);
    }

    async function onSearch() {
        setError('');
        if (nights < 1) {
            setError('Check-out must be after check-in');
            return;
        }
        setLoading(true);
        try {
            const data: any = await api(
                `/rooms/available?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`
            );
            setRooms(Array.isArray(data) ? data : data.rooms ?? []);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    const form = (
        <View style={styles.form}>
            <View style={styles.row}>
                <DateField
                    label="Check-in"
                    value={checkIn}
                    minimumDate={fromYMD(today)}
                    onChange={onCheckIn}
                />
                <DateField
                    label="Check-out"
                    value={checkOut}
                    minimumDate={fromYMD(addDays(checkIn, 1))}
                    onChange={onCheckOut}
                />
            </View>

            <View style={styles.guestRow}>
                <Text style={styles.guestLabel}>Guests</Text>
                <View style={styles.stepper}>
                    <Pressable
                        style={styles.stepBtn}
                        onPress={() => { setGuests(Math.max(1, guests - 1)); setRooms(null); }}
                    >
                        <Text style={styles.stepText}>-</Text>
                    </Pressable>
                    <Text style={styles.guestCount}>{guests}</Text>
                    <Pressable
                        style={styles.stepBtn}
                        onPress={() => { setGuests(Math.min(10, guests + 1)); setRooms(null); }}
                    >
                        <Text style={styles.stepText}>+</Text>
                    </Pressable>
                </View>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable style={styles.button} onPress={onSearch} disabled={loading}>
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.buttonText}>Search rooms</Text>
                )}
            </Pressable>

            {rooms && (
                <Text style={styles.resultsTitle}>
                    {rooms.length} room type{rooms.length === 1 ? '' : 's'} available · {nights} night
                    {nights === 1 ? '' : 's'}
                </Text>
            )}
        </View>
    );

    return (
        <>
            <Stack.Screen options={{ title: 'Search rooms' }} />
            <FlatList
                data={rooms ?? []}
                keyExtractor={(r) => r._id}
                ListHeaderComponent={form}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    rooms ? (
                        <Text style={styles.empty}>No rooms free for those dates. Try other dates.</Text>
                    ) : undefined
                }
                renderItem={({ item }) => (
                    <Pressable
                        style={styles.card}
                        onPress={() =>
                            router.push({
                                pathname: '/room/[id]',
                                params: { id: item._id, checkIn, checkOut, guests: String(guests) },
                            })
                        }
                    >
                        {item.images?.[0] ? (
                            <Image source={{ uri: item.images[0] }} style={styles.image} />
                        ) : (
                            <View style={[styles.image, styles.noImage]} />
                        )}
                        <View style={styles.cardBody}>
                            <Text style={styles.name}>{item.name}</Text>
                            <Text style={styles.meta}>
                                {item.bedType} · Up to {item.capacity} guests
                            </Text>
                            <Text style={styles.price}>{naira(item.pricePerNight * nights)}</Text>
                            <Text style={styles.meta}>
                                {naira(item.pricePerNight)} x {nights} night{nights === 1 ? '' : 's'}
                            </Text>
                        </View>
                    </Pressable>
                )}
            />
        </>
    );
}

const styles = StyleSheet.create({
    list: { padding: 16, gap: 16 },
    form: { gap: 12, marginBottom: 4 },
    row: { flexDirection: 'row', gap: 12 },
    guestRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: '#EFECE6', borderRadius: 8, padding: 12,
    },
    guestLabel: { fontSize: 16, color: '#1C2024', fontWeight: '600' },
    stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    stepBtn: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: '#8C6D46',
        alignItems: 'center', justifyContent: 'center',
    },
    stepText: { color: '#fff', fontSize: 20, fontWeight: '600' },
    guestCount: { fontSize: 18, fontWeight: '600', color: '#1C2024', minWidth: 20, textAlign: 'center' },
    error: { color: '#b3261e' },
    button: { backgroundColor: '#8C6D46', padding: 14, borderRadius: 8, alignItems: 'center' },
    buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
    resultsTitle: { fontSize: 16, fontWeight: '600', color: '#1C2024', marginTop: 8 },
    empty: { textAlign: 'center', color: '#6b6b6b', marginTop: 24 },
    card: { backgroundColor: '#EFECE6', borderRadius: 12, overflow: 'hidden' },
    image: { width: '100%', height: 180 },
    noImage: { backgroundColor: '#d9d4ca' },
    cardBody: { padding: 14, gap: 4 },
    name: { fontSize: 18, fontWeight: '600', color: '#1C2024' },
    meta: { color: '#5a5a5a' },
    price: { fontSize: 18, fontWeight: '700', color: '#8C6D46', marginTop: 4 },
});