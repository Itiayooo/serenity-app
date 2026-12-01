import { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useFonts, RockSalt_400Regular } from '@expo-google-fonts/rock-salt';
import { api } from '@/lib/api';
import { Testimonial } from '@/lib/types';

const CARD_WIDTH = 280;
const GAP = 16;

export default function TestimonialsShowcase() {
    const [items, setItems] = useState<Testimonial[]>([]);
    const [fontsLoaded] = useFonts({ RockSalt_400Regular });

    useEffect(() => {
        api<Testimonial[]>('/testimonials')
            .then(setItems)
            .catch(() => { });
    }, []);

    if (items.length === 0) return null;

    return (
        <View style={styles.section}>
            <Text style={styles.label}>TESTIMONIALS</Text>
            <Text style={styles.title}>
                Don't Take Our Word For It!{'\n'}Hear It From Our Top Clients
            </Text>

            <FlatList
                data={items}
                keyExtractor={(t) => t._id}
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={CARD_WIDTH + GAP}
                decelerationRate="fast"
                contentContainerStyle={{ paddingHorizontal: 20, gap: GAP, paddingVertical: 4 }}
                renderItem={({ item: t }) => (
                    <View style={styles.card}>
                        <View>
                            <Text style={styles.quoteMark}>“</Text>
                            <Text style={styles.message}>"{t.message}"</Text>
                        </View>
                        <View style={styles.author}>
                            <Text
                                style={[styles.name, fontsLoaded && { fontFamily: 'RockSalt_400Regular' }]}
                            >
                                {(t.name + (t.location ? `, ${t.location}` : '')).toUpperCase()}
                            </Text>
                            {t.role ? <Text style={styles.role}>{t.role}</Text> : null}
                        </View>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    section: { paddingVertical: 40 },
    label: { fontSize: 12, letterSpacing: 3, color: '#b68b47', fontWeight: '600', paddingHorizontal: 20 },
    title: { fontSize: 26, color: '#1F1F1F', lineHeight: 34, marginTop: 8, marginBottom: 24, paddingHorizontal: 20 },
    card: {
        width: CARD_WIDTH,
        minHeight: 360,
        backgroundColor: '#fff',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: '#C5A880',
        padding: 24,
        justifyContent: 'space-between',
    },
    quoteMark: { fontSize: 56, color: '#e5e7eb', lineHeight: 56 },
    message: { fontSize: 15, color: '#374151', lineHeight: 24 },
    author: { borderTopWidth: 1, borderTopColor: '#f1f1f1', paddingTop: 20 },
    name: { fontSize: 15, color: '#111827', lineHeight: 24 },
    role: { fontSize: 12, color: '#9ca3af', marginTop: 6 },
});