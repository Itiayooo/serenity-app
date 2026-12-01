import { useState } from 'react';
import {
    ImageBackground, View, Text, Pressable, useWindowDimensions, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import DateField from '@/components/date-field';
import { toYMD, fromYMD, addDays } from '@/lib/types';

const PERSON_OPTIONS = [
    { label: '1 Person', value: 1 },
    { label: '2 Persons', value: 2 },
    { label: '3+ Persons', value: 3 },
];

export default function Hero() {
    const router = useRouter();
    const { height } = useWindowDimensions();
    const today = toYMD(new Date());
    const [checkIn, setCheckIn] = useState(today);
    const [checkOut, setCheckOut] = useState(addDays(today, 1));
    const [guests, setGuests] = useState<number | null>(null);

    function onCheckIn(v: string) {
        setCheckIn(v);
        if (checkOut <= v) setCheckOut(addDays(v, 1));
    }

    function onSearch() {
        router.push({
            pathname: '/search',
            params: { checkIn, checkOut, guests: String(guests ?? 1), auto: '1' },
        });
    }

    return (
        <ImageBackground
            source={require('../../../assets/images/hero-image.jpg')}
            style={[styles.hero, { minHeight: height }]}
        >
            <View style={styles.overlay} />

            <View style={styles.textBlock}>
                <Text style={styles.title}>{'Experience\nComfort, Luxury,\nand Serenity'}</Text>
                <Text style={styles.desc}>
                    Escape the ordinary and indulge in a refined stay where world-class amenities,
                    exceptional service, and breathtaking surroundings come together to create
                    unforgettable memories whether you're here for business, romance, or relaxation.
                </Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.label}>Location</Text>
                <View style={styles.fieldDisabled}>
                    <Text style={styles.disabledText}>Grand Azure Hotel</Text>
                </View>

                <Text style={styles.label}>Person</Text>
                <View style={styles.chips}>
                    {PERSON_OPTIONS.map((o) => {
                        const active = guests === o.value;
                        return (
                            <Pressable
                                key={o.value}
                                style={[styles.chip, active && styles.chipActive]}
                                onPress={() => setGuests(active ? null : o.value)}
                            >
                                <Text style={[styles.chipText, active && styles.chipTextActive]}>{o.label}</Text>
                            </Pressable>
                        );
                    })}
                </View>

                <Text style={styles.label}>Check-In</Text>
                <View style={styles.row}>
                    <DateField
                        value={checkIn}
                        minimumDate={fromYMD(today)}
                        onChange={onCheckIn}
                        bg="#F4F4F4"
                    />
                </View>

                <Text style={styles.label}>Check-Out</Text>
                <View style={styles.row}>
                    <DateField
                        value={checkOut}
                        minimumDate={fromYMD(addDays(checkIn, 1))}
                        onChange={setCheckOut}
                        bg="#F4F4F4"
                    />
                </View>

                <Pressable style={styles.button} onPress={onSearch}>
                    <Text style={styles.buttonText}>Search</Text>
                </Pressable>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    hero: { justifyContent: 'space-between', paddingTop: 140, paddingBottom: 20, paddingHorizontal: 16 },
    // overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
    overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.5)' },
    textBlock: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 8 },
    title: { color: '#fff', fontSize: 36, fontWeight: '500', lineHeight: 42, textAlign: 'center' },
    desc: {
        color: 'rgba(255,255,255,0.85)', fontSize: 15, fontWeight: '300',
        lineHeight: 24, textAlign: 'center', marginTop: 16,
    },
    card: { backgroundColor: '#fff', borderRadius: 12, padding: 20, gap: 6 },
    label: { fontSize: 12, color: '#282828', marginTop: 8 },
    row: { flexDirection: 'row' },
    fieldDisabled: { backgroundColor: '#F4F4F4', borderRadius: 12, padding: 14 },
    disabledText: { color: '#9ca3af', fontSize: 14 },
    chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
    chip: { backgroundColor: '#F4F4F4', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14 },
    chipActive: { backgroundColor: '#8C6D46' },
    chipText: { color: '#6b7280', fontSize: 13 },
    chipTextActive: { color: '#fff' },
    button: {
        backgroundColor: '#8C6D46', borderRadius: 12, paddingVertical: 14,
        alignItems: 'center', marginTop: 16,
    },
    buttonText: { color: '#fff', fontSize: 15 },
});