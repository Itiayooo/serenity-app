
import { useEffect, useState } from 'react';
import {
    View, Text, Image, FlatList, ScrollView, Pressable, ActivityIndicator,
    useWindowDimensions, StyleSheet,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { Room, naira, nightsBetween, fmtDate } from '@/lib/types';

export default function RoomDetails() {
    const { id, checkIn, checkOut, guests } = useLocalSearchParams<{
        id: string;
        checkIn?: string;
        checkOut?: string;
        guests?: string;
    }>();

    const { width } = useWindowDimensions();
    const router = useRouter();

    const [room, setRoom] = useState<Room | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(0);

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

    const hasStay = !!(checkIn && checkOut && guests);
    const nights = hasStay ? nightsBetween(checkIn!, checkOut!) : 0;
    const tooMany = hasStay && Number(guests) > room.capacity;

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

                    {hasStay ? (
                        <>
                            <View style={styles.stay}>
                                <Text style={styles.sectionTitle}>Your stay</Text>
                                <Text style={styles.text}>
                                    {fmtDate(checkIn!)} to {fmtDate(checkOut!)}
                                </Text>
                                <Text style={styles.text}>
                                    {nights} night{nights === 1 ? '' : 's'} · {guests} guest{guests === '1' ? '' : 's'}
                                </Text>
                                <Text style={styles.price}>{naira(room.pricePerNight * nights)}</Text>
                                {tooMany && (
                                    <Text style={styles.warn}>This room takes up to {room.capacity} guests.</Text>
                                )}
                            </View>
                            <Pressable
                                style={[styles.button, tooMany && styles.buttonOff]}
                                disabled={tooMany}
                                onPress={() =>
                                    router.push({ pathname: '/checkout', params: { id: room._id, checkIn, checkOut, guests } })
                                }
                            >
                                <Text style={styles.buttonText}>Book now</Text>
                            </Pressable>
                        </>
                    ) : (
                        <Pressable style={styles.button} onPress={() => router.push('/search')}>
                            <Text style={styles.buttonText}>Check availability</Text>
                        </Pressable>
                    )}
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
    button: {
        backgroundColor: '#8C6D46', padding: 14, borderRadius: 8,
        alignItems: 'center', marginTop: 24, marginBottom: 24,
    },
    buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
    stay: { backgroundColor: '#EFECE6', borderRadius: 12, padding: 14, gap: 4, marginTop: 20 },
    warn: { color: '#b3261e', marginTop: 4 },
    buttonOff: { opacity: 0.4 },
});
