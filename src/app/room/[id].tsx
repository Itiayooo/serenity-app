import { useEffect, useRef, useState } from 'react';
import {
    View, Text, Image, FlatList, ScrollView, Pressable, ActivityIndicator,
    useWindowDimensions, StyleSheet,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Navbar from '@/components/Navbar';
import Footer from '@/components/landing/Footer';
import DateField from '@/components/date-field';
import { api } from '@/lib/api';
import { Room, naira, nightsBetween, toYMD, fromYMD, addDays } from '@/lib/types';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

function facilityIcon(f: string): IconName {
    const n = f.toLowerCase();
    if (n.includes('wifi') || n.includes('wi-fi')) return 'wifi';
    if (n.includes('air') || n.includes('condition')) return 'air-conditioner';
    if (n.includes('tv')) return 'television';
    if (n.includes('safe')) return 'lock-outline';
    if (n.includes('coffee')) return 'coffee-outline';
    if (n.includes('fridge') || n.includes('refrigerator')) return 'fridge-outline';
    return 'check';
}

export default function RoomDetails() {
    const router = useRouter();
    const params = useLocalSearchParams<{
        id: string;
        checkIn?: string;
        checkOut?: string;
        guests?: string;
    }>();
    const { id } = params;
    const { width, height } = useWindowDimensions();
    const today = toYMD(new Date());
    const listRef = useRef<FlatList<string>>(null);

    const [room, setRoom] = useState<Room | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(0);

    const [checkIn, setCheckIn] = useState(params.checkIn ?? today);
    const [checkOut, setCheckOut] = useState(params.checkOut ?? addDays(today, 1));
    const [guests, setGuests] = useState(Number(params.guests) || 1);
    const [checking, setChecking] = useState(false);
    const [availError, setAvailError] = useState('');

    useEffect(() => {
        api<Room>(`/rooms/${id}`)
            .then((r) => {
                setRoom(r);
                setGuests((g) => Math.min(g, r.capacity || g));
            })
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <View style={styles.center}>
                <Stack.Screen options={{ headerShown: false }} />
                <ActivityIndicator size="large" color="#8C6D46" />
                <Text style={styles.statusText}>Loading room details...</Text>
            </View>
        );
    }

    if (error || !room) {
        return (
            <View style={styles.center}>
                <Stack.Screen options={{ headerShown: false }} />
                <Text style={styles.error}>{error || 'Room not found'}</Text>
            </View>
        );
    }

    const images = Array.isArray(room.images) ? room.images : [];
    const nights = nightsBetween(checkIn, checkOut);
    const total = room.pricePerNight * Math.max(nights, 0);
    const guestOptions = Array.from({ length: room.capacity || 2 }, (_, i) => i + 1);

    function goTo(index: number) {
        const n = images.length;
        const next = (index + n) % n;
        listRef.current?.scrollToIndex({ index: next, animated: true });
        setPage(next);
    }

    function onCheckIn(v: string) {
        setCheckIn(v);
        if (nightsBetween(v, checkOut) < 1) setCheckOut(addDays(v, 1));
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
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="light" />
            <ScrollView>
                {/* Gallery */}
                <View style={{ height }}>
                    {images.length > 0 ? (
                        <FlatList
                            ref={listRef}
                            data={images}
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(uri, i) => uri + i}
                            getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
                            onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
                            renderItem={({ item }) => (
                                <Image source={{ uri: item }} style={{ width, height }} />
                            )}
                        />
                    ) : (
                        <View style={{ width, height, backgroundColor: '#222' }} />
                    )}
                    <View style={styles.dim} pointerEvents="none" />
                    {images.length > 1 && (
                        <View style={styles.arrows} pointerEvents="box-none">
                            <Pressable style={styles.arrow} onPress={() => goTo(page - 1)} accessibilityLabel="Previous image">
                                <MaterialCommunityIcons name="chevron-left" size={26} color="#1f2937" />
                            </Pressable>
                            <Pressable style={styles.arrow} onPress={() => goTo(page + 1)} accessibilityLabel="Next image">
                                <MaterialCommunityIcons name="chevron-right" size={26} color="#1f2937" />
                            </Pressable>
                        </View>
                    )}
                </View>

                {/* Details */}
                <View style={styles.body}>
                    <Text style={styles.name}>{room.name}</Text>

                    <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                            <MaterialCommunityIcons name="arrow-expand-all" size={16} color="#9ca3af" />
                            <Text style={styles.meta}>{room.roomSize}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <MaterialCommunityIcons name="bed-outline" size={16} color="#9ca3af" />
                            <Text style={styles.meta}>{room.bedType} Bedroom</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <MaterialCommunityIcons name="account-group-outline" size={16} color="#9ca3af" />
                            <Text style={styles.meta}>{room.capacity} guests</Text>
                        </View>
                    </View>

                    <Text style={styles.description}>{room.description}</Text>

                    {room.features?.length > 0 && (
                        <View style={styles.block}>
                            <Text style={styles.heading}>Features</Text>
                            {room.features.map((f, i) => (
                                <View key={i} style={styles.featureRow}>
                                    <View style={styles.checkCircle}>
                                        <MaterialCommunityIcons name="check" size={12} color="#896D43" />
                                    </View>
                                    <Text style={styles.featureText}>{f}</Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {room.facilities?.length > 0 && (
                        <View style={styles.block}>
                            <Text style={styles.heading}>Facilities</Text>
                            <View style={styles.facilities}>
                                {room.facilities.map((f, i) => (
                                    <View key={i} style={styles.facility}>
                                        <MaterialCommunityIcons name={facilityIcon(f)} size={16} color="#896D43" />
                                        <Text style={styles.facilityText}>{f}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Reserve card */}
                    <View style={styles.reserve}>
                        <View style={styles.reserveHead}>
                            <Text style={styles.reserveTitle}>RESERVE:</Text>
                            <Text>
                                <Text style={styles.price}>{naira(room.pricePerNight)}</Text>
                                <Text style={styles.perNight}> /night</Text>
                            </Text>
                        </View>

                        <Text style={styles.fieldLabel}>Check-In</Text>
                        <View style={{ flexDirection: 'row' }}>
                            <DateField value={checkIn} minimumDate={fromYMD(today)} onChange={onCheckIn} bg="#fff" />
                        </View>

                        <Text style={styles.fieldLabel}>Check-Out</Text>
                        <View style={{ flexDirection: 'row' }}>
                            <DateField
                                value={checkOut}
                                minimumDate={fromYMD(addDays(checkIn, 1))}
                                onChange={(v) => { setCheckOut(v); setAvailError(''); }}
                                bg="#fff"
                            />
                        </View>

                        <Text style={styles.fieldLabel}>Person</Text>
                        <View style={styles.chips}>
                            {guestOptions.map((n) => (
                                <Pressable
                                    key={n}
                                    style={[styles.chip, guests === n && styles.chipActive]}
                                    onPress={() => { setGuests(n); setAvailError(''); }}
                                >
                                    <Text style={[styles.chipText, guests === n && styles.chipTextActive]}>
                                        {n} {n === 1 ? 'Guest' : 'Guests'}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>

                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>
                                Total Cost{nights > 0 ? ` (${nights} night${nights === 1 ? '' : 's'})` : ''}
                            </Text>
                            <Text style={styles.total}>{naira(total)}</Text>
                        </View>

                        {availError ? <Text style={styles.error}>{availError}</Text> : null}

                        <Pressable
                            style={[styles.button, checking && { opacity: 0.5 }]}
                            onPress={onBook}
                            disabled={checking}
                        >
                            {checking ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.buttonText}>Book Now</Text>
                            )}
                        </Pressable>
                    </View>
                </View>

                <Footer />
            </ScrollView>
            <Navbar />
        </View>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: 24 },
    statusText: { color: '#6b7280' },
    error: { color: '#ef4444', textAlign: 'center' },
    dim: {
        ...StyleSheet.absoluteFill,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    arrows: {
        ...StyleSheet.absoluteFill,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    arrow: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.9)',
        alignItems: 'center', justifyContent: 'center',
    },

    body: { paddingHorizontal: 20, paddingTop: 40, paddingBottom: 48, gap: 28 },
    name: { fontSize: 30, fontWeight: '500', color: '#111827' },
    metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: -12 },
    metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    meta: { fontSize: 13, color: '#9ca3af', fontWeight: '300' },
    description: { fontSize: 15, color: '#6b7280', lineHeight: 24, fontWeight: '300' },

    block: { gap: 14 },
    heading: { fontSize: 20, fontWeight: '500', color: '#111827' },
    featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
    checkCircle: {
        width: 20, height: 20, borderRadius: 10, backgroundColor: '#DAD2C5',
        alignItems: 'center', justifyContent: 'center', marginTop: 1,
    },
    featureText: { flex: 1, fontSize: 14, color: '#4b5563', fontWeight: '300', lineHeight: 20 },
    facilities: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
    facility: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 10 },
    facilityText: { fontSize: 13, color: '#4b5563', fontWeight: '300', flexShrink: 1 },

    reserve: { backgroundColor: '#EFECE6', borderRadius: 16, padding: 24, gap: 6 },
    reserveHead: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline',
        borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.12)', paddingBottom: 16, marginBottom: 8,
    },
    reserveTitle: { fontSize: 17, fontWeight: '500', color: '#111827', letterSpacing: 1.2 },
    price: { fontSize: 22, fontWeight: '600', color: '#111827' },
    perNight: { fontSize: 12, color: '#6b7280', fontWeight: '300' },
    fieldLabel: { fontSize: 12, color: '#4b5563', fontWeight: '300', marginTop: 8 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { backgroundColor: '#fff', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14 },
    chipActive: { backgroundColor: '#8C6D46' },
    chipText: { fontSize: 13, color: '#374151' },
    chipTextActive: { color: '#fff' },
    totalRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.12)', paddingTop: 16, marginTop: 16,
    },
    totalLabel: { fontSize: 14, fontWeight: '500', color: '#1f2937' },
    total: { fontSize: 20, fontWeight: '600', color: '#111827' },
    button: { backgroundColor: '#8C6D46', borderRadius: 8, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
    buttonText: { color: '#fff', fontSize: 14, fontWeight: '500' },
});