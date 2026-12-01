import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import DateField from '@/components/date-field';
import { toYMD, fromYMD, addDays } from '@/lib/types';

const PERSON_OPTIONS = [
    { label: '1 Person', value: 1 },
    { label: '2 Persons', value: 2 },
    { label: '3+ Persons', value: 3 },
];

type Props = {
    initialCheckIn?: string;
    initialCheckOut?: string;
    initialGuests?: number | null;
    onSearch: (checkIn: string, checkOut: string, guests: number | null) => void;
};

export default function SearchCard({ initialCheckIn, initialCheckOut, initialGuests = null, onSearch }: Props) {
    const today = toYMD(new Date());
    const [checkIn, setCheckIn] = useState(initialCheckIn ?? today);
    const [checkOut, setCheckOut] = useState(initialCheckOut ?? addDays(today, 1));
    const [guests, setGuests] = useState<number | null>(initialGuests);

    function onCheckIn(v: string) {
        setCheckIn(v);
        if (checkOut <= v) setCheckOut(addDays(v, 1));
    }

    return (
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
                <DateField value={checkIn} minimumDate={fromYMD(today)} onChange={onCheckIn} bg="#F4F4F4" />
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

            <Pressable style={styles.button} onPress={() => onSearch(checkIn, checkOut, guests)}>
                <Text style={styles.buttonText}>Search</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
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
    button: { backgroundColor: '#8C6D46', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
    buttonText: { color: '#fff', fontSize: 15 },
});