import { View, Text, Image, useWindowDimensions, StyleSheet } from 'react-native';

const images = [
    require('../../../assets/images/welcome-image-i.png'),
    require('../../../assets/images/welcome-image-ii.png'),
    require('../../../assets/images/welcome-image-iii.png'),
    require('../../../assets/images/welcome-image-iv.png'),
    require('../../../assets/images/welcome-image-v.png'),
    require('../../../assets/images/welcome-image-vi.png'),
];

export default function WelcomeSection() {
    const { width } = useWindowDimensions();
    const size = (width - 40 - 20) / 3; // 20px side padding, 10px gaps

    return (
        <View style={styles.section}>
            <Text style={styles.title}>Welcome To Serenity</Text>
            <Text style={styles.desc}>
                Experience comfort and elegance like never before, with spaces designed for
                relaxation and luxury.
            </Text>
            <View style={styles.grid}>
                {images.map((src, i) => (
                    <Image key={i} source={src} style={{ width: size, aspectRatio: 4 / 5, borderRadius: 14 }} />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    section: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 20 },
    title: { fontSize: 32, fontWeight: '500', color: '#282828', textAlign: 'center' },
    desc: { fontSize: 15, color: '#666', textAlign: 'center', lineHeight: 22, marginTop: 12, marginBottom: 28 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
});