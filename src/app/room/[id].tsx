import { useEffect, useState } from 'react';
import {
    View, Text, Image, FlatList, ScrollView, Pressable, ActivityIndicator,
    useWindowDimensions, StyleSheet,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import DateField from '@/components/date-field';
import { api } from '@/lib/api';
import { Room, naira, nightsBetween, toYMD, fromYMD } from '@/lib/types';

const addDays = (ymd: string, n: number) => {
    const d = fromYMD(ymd);
    d.setDate(d.getDate() + n);
    return toYMD(d);
};

export default function RoomDetails() {
    const router = useRouter();
    const params = useLocalSearchParams<{
        id: string;
        checkIn?: string;
        checkOut?: string;
        guests?: string;
    }>();
    const { id } = params;
    const { width } = useWindowDimensions();
    const today = toYMD(new Date());

    const [room, setRoom] = useState<Room | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(0);

    // dates and guests start from the search screen if you came from there
    const [checkIn, setCheckIn] = useState(params.checkIn ?? today);
    const [checkOut, setCheckOut] = useState(params.checkOut ?? addDays(today, 1));
    const [guests, setGuests] = useState(Number(params.guests) || 1);
    const [checking, setChecking] = useState(false);
    const [availError, setAvailError] = useState('');

    useEffect(() => {
        api<Room>(`/rooms/${id}`)
            .then(setRoom)
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#8C6D46" />
            </View>
        );
    }

    if (error || !room) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>{error || 'Room not found'}</Text>
            </View>
        );
    }

    const nights = nightsBetween(checkIn, checkOut);
    const tooMany = guests > room.capacity;

    function onCheckIn(v: string) {
        setCheckIn(v);
        if (nightsBetween(v, checkOut) < 1) setCheckOut(addDays(v, 1));
        setAvailError('');
    }

    function onCheckOut(v: string) {
        setCheckOut(v);
        setAvailError('');
    }

    async function onBook() {
        setAvailError('');
        if (nights < 1) return setAvailError('Check-out must be after check-in');
        if (guests > room!.capacity) return setAvailError(`This room takes up to ${room!.capacity} guests`);
        setChecking(true);
        try {
            const data: any = await api(
                `/rooms/available?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`
            );
            const list: Room[] = Array.isArray(data) ? data : data.rooms ?? [];
            if (!list.some((r) => r._id === room!._id)) {
                setAvailError('This room is not available for those dates. Try other dates.');
                return;
            }
            router.push({
                pathname: '/checkout',
                params: { id: room!._id, checkIn, checkOut, guests: String(guests) },
            });
        } catch (e: any) {
            setAvailError(e.message);
        } finally {
            setChecking(false);
        }
    }

    return (
        <>
            <Stack.Screen options={{ title: room.name }} />
            <ScrollView>
                {room.images?.length > 0 ? (
                    <View>
                        <FlatList
                            data={room.images}
                            keyExtractor={(uri, i) => uri + i}
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            onMomentumScrollEnd={(e) =>
                                setPage(Math.round(e.nativeEvent.contentOffset.x / width))
                            }
                            renderItem={({ item }) => (
                                <Image source={{ uri: item }} style={{ width, height: 260 }} />
                            )}
                        />
                        <View style={styles.counter}>
                            <Text style={styles.counterText}>
                                {page + 1} / {room.images.length}
                            </Text>
                        </View>
                    </View>
                ) : (
                    <View style={[styles.noImage, { width }]} />
                )}

                <View style={styles.body}>
                    <Text style={styles.name}>{room.name}</Text>
                    <Text style={styles.meta}>
                        {room.bedType} · {room.roomSize} · Up to {room.capacity} guests
                    </Text>
                    {room.numReviews > 0 && (
                        <Text style={styles.meta}>
                            ★ {room.rating.toFixed(1)} ({room.numReviews} reviews)
                        </Text>
                    )}
                    <Text style={styles.price}>
                        {naira(room.pricePerNight)} <Text style={styles.perNight}>/ night</Text>
                    </Text>

                    <Text style={styles.sectionTitle}>About this room</Text>
                    <Text style={styles.text}>{room.description}</Text>

                    {room.features?.length > 0 && (
                        <>
                            <Text style={styles.sectionTitle}>Features</Text>
                            {room.features.map((f, i) => (
                                <Text key={i} style={styles.text}>• {f}</Text>
                            ))}
                        </>
                    )}

                    {room.facilities?.length > 0 && (
                        <>
                            <Text style={styles.sectionTitle}>Facilities</Text>
                            <View style={styles.chips}>
                                {room.facilities.map((f, i) => (
                                    <View key={i} style={styles.chip}>
                                        <Text style={styles.chipText}>{f}</Text>
                                    </View>
                                ))}
                            </View>
                        </>
                    )}

                    <Text style={styles.sectionTitle}>Your stay</Text>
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
                                onPress={() => { setGuests(Math.max(1, guests - 1)); setAvailError(''); }}
                            >
                                <Text style={styles.stepText}>-</Text>
                            </Pressable>
                            <Text style={styles.guestCount}>{guests}</Text>
                            <Pressable
                                style={styles.stepBtn}
                                onPress={() => { setGuests(Math.min(room.capacity, guests + 1)); setAvailError(''); }}
                            >
                                <Text style={styles.stepText}>+</Text>
                            </Pressable>
                        </View>
                    </View>

                    <View style={styles.totalBox}>
                        <Text style={styles.meta}>
                            {naira(room.pricePerNight)} x {nights > 0 ? nights : 0} night{nights === 1 ? '' : 's'}
                        </Text>
                        <Text style={styles.total}>{naira(room.pricePerNight * Math.max(nights, 0))}</Text>
                    </View>

                    {availError ? <Text style={styles.error}>{availError}</Text> : null}

                    <Pressable
                        style={[styles.button, (checking || tooMany) && styles.buttonOff]}
                        onPress={onBook}
                        disabled={checking || tooMany}
                    >
                        {checking ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>Book now</Text>
                        )}
                    </Pressable>
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    error: { color: '#b3261e', textAlign: 'center' },
    noImage: { height: 260, backgroundColor: '#d9d4ca' },
    counter: {
        position: 'absolute', right: 12, bottom: 12,
        backgroundColor: 'rgba(28,32,36,0.7)', borderRadius: 12,
        paddingHorizontal: 10, paddingVertical: 4,
    },
    counterText: { color: '#fff', fontSize: 12 },
    body: { padding: 16, gap: 6 },
    name: { fontSize: 24, fontWeight: '700', color: '#1C2024' },
    meta: { color: '#5a5a5a' },
    price: { fontSize: 22, fontWeight: '700', color: '#8C6D46', marginTop: 8 },
    perNight: { fontSize: 14, fontWeight: '400', color: '#5a5a5a' },
    sectionTitle: { fontSize: 17, fontWeight: '600', color: '#1C2024', marginTop: 16 },
    text: { color: '#1C2024', lineHeight: 22 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { backgroundColor: '#EFECE6', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
    chipText: { color: '#1C2024', fontSize: 13 },
    row: { flexDirection: 'row', gap: 12, marginTop: 4 },
    guestRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: '#EFECE6', borderRadius: 8, padding: 12, marginTop: 8,
    },
    guestLabel: { fontSize: 16, color: '#1C2024', fontWeight: '600' },
    stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    stepBtn: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: '#8C6D46',
        alignItems: 'center', justifyContent: 'center',
    },
    stepText: { color: '#fff', fontSize: 20, fontWeight: '600' },
    guestCount: { fontSize: 18, fontWeight: '600', color: '#1C2024', minWidth: 20, textAlign: 'center' },
    totalBox: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginTop: 12,
    },
    total: { fontSize: 20, fontWeight: '700', color: '#8C6D46' },
    button: {
        backgroundColor: '#8C6D46', padding: 14, borderRadius: 8,
        alignItems: 'center', marginTop: 12, marginBottom: 24,
    },
    buttonOff: { opacity: 0.5 },
    buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});