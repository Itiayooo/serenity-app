import { useEffect, useState } from 'react';
import {
    View, Text, Image, TextInput, Pressable, ActivityIndicator, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { Room } from '@/lib/types';

function Stars({ rating }: { rating: number }) {
    return (
        <View style={{ flexDirection: 'row' }}>
            {[0, 1, 2, 3, 4].map((i) => (
                <Text key={i} style={{ fontSize: 15, color: i < Math.round(rating || 0) ? '#F5B041' : '#e5e7eb' }}>
                    ★
                </Text>
            ))}
        </View>
    );
}

export default function RoomsShowcase() {
    const router = useRouter();
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [term, setTerm] = useState('');

    useEffect(() => {
        api<Room[]>('/rooms')
            .then(setRooms)
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));
    }, []);

    const filtered = rooms.filter((r) => r.name.toLowerCase().includes(term.toLowerCase()));

    return (
        <View style={styles.section}>
            <Text style={styles.title}>Explore Our Best{'\n'}Rooms List</Text>
            <Text style={styles.desc}>
                Discover our carefully curated collection of rooms and suites, designed for
                ultimate comfort and refined luxury.
            </Text>
            <TextInput
                style={styles.search}
                placeholder="Find Rooms"
                placeholderTextColor="#b5b5b5"
                value={term}
                onChangeText={setTerm}
            />

            {loading ? (
                <View style={styles.status}>
                    <ActivityIndicator color="#8C6D46" />
                    <Text style={styles.statusText}>Loading rooms...</Text>
                </View>
            ) : error ? (
                <Text style={styles.error}>{error}</Text>
            ) : (
                filtered.map((room) => (
                    <Pressable
                        key={room._id}
                        style={styles.card}
                        onPress={() => router.push({ pathname: '/room/[id]', params: { id: room._id } })}
                    >
                        {room.images?.[0] ? (
                            <Image source={{ uri: room.images[0] }} style={styles.image} />
                        ) : (
                            <View style={[styles.image, { backgroundColor: '#e5e5e5' }]} />
                        )}
                        <Text style={styles.name}>{room.name}</Text>
                        <Text style={styles.meta}>
                            {room.bedType} Bed, {room.roomSize}
                        </Text>
                        <View style={styles.ratingRow}>
                            <Stars rating={room.rating} />
                            {room.numReviews > 0 && <Text style={styles.reviews}>({room.numReviews})</Text>}
                        </View>
                    </Pressable>
                ))
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    section: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 },
    title: { fontSize: 32, fontWeight: '500', color: '#282828', lineHeight: 38 },
    desc: { fontSize: 13, color: '#9a9a9a', lineHeight: 20, marginTop: 12 },
    search: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e5e5e5',
        borderRadius: 999,
        paddingVertical: 12,
        paddingHorizontal: 22,
        fontSize: 15,
        color: '#333',
        marginTop: 16,
        marginBottom: 24,
    },
    status: { alignItems: 'center', gap: 8, paddingVertical: 24 },
    statusText: { color: '#6b6b6b' },
    error: { color: '#b3261e', textAlign: 'center', paddingVertical: 24 },
    card: { marginBottom: 28 },
    image: { width: '100%', aspectRatio: 16 / 11, borderRadius: 22, marginBottom: 12 },
    name: { fontSize: 16, fontWeight: '500', color: '#1A1A1A' },
    meta: { fontSize: 12, color: '#9a9a9a', marginTop: 2 },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
    reviews: { fontSize: 11, color: '#9a9a9a' },
});