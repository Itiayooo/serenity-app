import { useEffect, useState } from 'react';
import {
    View, Text, Image, Pressable, ScrollView, ActivityIndicator, StyleSheet,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Navbar from '@/components/Navbar';
import PageHero from '@/components/PageHero';
import SearchCard from '@/components/SearchCard';
import Footer from '@/components/landing/Footer';
import { api } from '@/lib/api';
import { Room, fmtDate } from '@/lib/types';

const fallbackImage = require('../../assets/images/room_hero.jpg');

function Stars({ rating }: { rating: number }) {
    return (
        <View style={{ flexDirection: 'row' }}>
            {[0, 1, 2, 3, 4].map((i) => (
                <Text key={i} style={{ fontSize: 16, color: i < Math.round(rating || 0) ? '#fbbf24' : '#d1d5db' }}>
                    ★
                </Text>
            ))}
        </View>
    );
}

export default function Rooms() {
    const router = useRouter();
    const { checkIn, checkOut, guests } = useLocalSearchParams<{
        checkIn?: string;
        checkOut?: string;
        guests?: string;
    }>();
    const isFiltered = Boolean(checkIn && checkOut);

    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError('');
        const path = isFiltered
            ? `/rooms/available?checkIn=${checkIn}&checkOut=${checkOut}${guests ? `&guests=${guests}` : ''}`
            : '/rooms';
        api<any>(path)
            .then((data) => {
                if (!cancelled) setRooms(Array.isArray(data) ? data : data.rooms ?? []);
            })
            .catch((e) => {
                if (!cancelled) setError(e.message || 'Failed to fetch rooms');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [checkIn, checkOut, guests, isFiltered]);

    function onSearch(ci: string, co: string, g: number | null) {
        router.setParams({ checkIn: ci, checkOut: co, guests: g ? String(g) : undefined });
    }

    function openRoom(room: Room) {
        router.push({
            pathname: '/room/[id]',
            params: {
                id: room._id,
                ...(isFiltered ? { checkIn, checkOut } : {}),
                ...(isFiltered && guests ? { guests } : {}),
            },
        });
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="light" />
            <ScrollView>
                <PageHero
                    source={fallbackImage}
                    title={'Choose Your\nPerfect Stay'}
                    description="From cozy standard rooms to luxurious suites, find the space that suits your journey."
                >
                    <SearchCard
                        initialCheckIn={checkIn}
                        initialCheckOut={checkOut}
                        initialGuests={guests ? Number(guests) : null}
                        onSearch={onSearch}
                    />
                </PageHero>

                <View style={styles.section}>
                    <Text style={styles.title}>A Room For Every Desire</Text>
                    <Text style={styles.desc}>
                        Immerse yourself in beautifully designed accommodations tailored to elevate your experience.
                    </Text>
                    {isFiltered && (
                        <Text style={styles.filterNote}>
                            Showing rooms available {fmtDate(checkIn!)} to {fmtDate(checkOut!)}
                            {guests ? ` for ${guests} guest(s)` : ''}
                        </Text>
                    )}

                    {loading && (
                        <View style={styles.status}>
                            <ActivityIndicator color="#8C6D46" />
                            <Text style={styles.statusText}>Loading rooms...</Text>
                        </View>
                    )}
                    {error ? <Text style={styles.error}>{error}</Text> : null}
                    {!loading && !error && rooms.length === 0 && (
                        <Text style={styles.statusText}>
                            {isFiltered
                                ? 'No rooms available for the selected dates/guests. Try different dates.'
                                : 'No rooms found.'}
                        </Text>
                    )}

                    {!loading &&
                        rooms.map((room) => (
                            <Pressable key={room._id} style={styles.card} onPress={() => openRoom(room)}>
                                <Image
                                    source={room.images?.[0] ? { uri: room.images[0] } : fallbackImage}
                                    style={styles.image}
                                />
                                <Text style={styles.name}>{room.name}</Text>
                                <Text style={styles.roomDesc} numberOfLines={3}>
                                    {room.description}
                                </Text>
                                <View style={styles.ratingRow}>
                                    <Stars rating={room.rating} />
                                    {room.numReviews > 0 && <Text style={styles.reviews}>({room.numReviews})</Text>}
                                </View>
                                <Text style={styles.dive}>Dive In ›</Text>
                            </Pressable>
                        ))}
                </View>

                <Footer />
            </ScrollView>
            <Navbar />
        </View>
    );
}

const styles = StyleSheet.create({
    section: { paddingHorizontal: 24, paddingVertical: 48 },
    title: { fontSize: 30, fontWeight: '500', color: '#111827', textAlign: 'center', marginBottom: 12 },
    desc: { fontSize: 14, fontWeight: '300', color: '#4b5563', textAlign: 'center', lineHeight: 22 },
    filterNote: { fontSize: 12, color: '#896D43', fontWeight: '500', textAlign: 'center', marginTop: 12 },
    status: { alignItems: 'center', gap: 8, paddingVertical: 24 },
    statusText: { color: '#6b7280', textAlign: 'center', paddingVertical: 24 },
    error: { color: '#ef4444', textAlign: 'center', paddingVertical: 24 },
    card: { marginTop: 40, gap: 8 },
    image: { width: '100%', aspectRatio: 16 / 10, borderRadius: 16 },
    name: { fontSize: 22, fontWeight: '500', color: '#111827', marginTop: 8 },
    roomDesc: { fontSize: 14, color: '#6b7280', lineHeight: 22 },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    reviews: { fontSize: 12, color: '#9ca3af' },
    dive: { fontSize: 14, fontWeight: '500', color: '#1f2937', marginTop: 4 },
});