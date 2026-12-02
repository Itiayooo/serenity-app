import { View, Text, Image, useWindowDimensions, StyleSheet } from 'react-native';

const PAD = 24;
const RATIO = 1; // image height as a fraction of its width (1 = square). Smaller = shorter

const features = [
    { id: 1, image: require('../../../assets/images/learn-more-i.png'), alt: 'Resort Pool and Villa' },
    { id: 2, image: require('../../../assets/images/learn-more-ii.png'), alt: 'Oceanview Cabanas at Sunset' },
    { id: 3, image: require('../../../assets/images/learn-more-iii.png'), alt: 'Tropical Pool Area' },
];

export default function ExperienceSection() {
    const { width } = useWindowDimensions();
    const imgW = width - PAD * 2;

    return (
        <View style={styles.section}>
            <Text style={styles.title}>{'Where Hospitality\nBecomes An Experience'}</Text>
            <Text style={styles.sub}>
                Learn more about what makes your stay with us truly unforgettable.
            </Text>

            <View style={styles.cards}>
                {features.map((f) => (
                    <Image
                        key={f.id}
                        source={f.image}
                        resizeMode="cover"
                        style={{ width: imgW, height: imgW * RATIO, borderRadius: 16 }}
                        accessibilityLabel={f.alt}
                    />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    section: { backgroundColor: '#fff', paddingHorizontal: PAD, paddingVertical: 48 },
    title: { fontSize: 32, fontWeight: '500', color: '#282828', lineHeight: 38 },
    sub: { fontSize: 14, color: '#808080', lineHeight: 22, marginTop: 14, marginBottom: 32 },
    cards: { gap: 24 },
});