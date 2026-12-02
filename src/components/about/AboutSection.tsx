import { View, Text, Image, useWindowDimensions, StyleSheet } from 'react-native';

const PAD = 24;
const RATIO = 0.7; // image height as a fraction of its width

export default function AboutSection() {
  const { width } = useWindowDimensions();
  const imgW = width - PAD * 2;

  return (
    <View style={styles.section}>
      <Text style={styles.title}>About Us</Text>
      <Text style={styles.intro}>
        Discover a sanctuary where coastal luxury meets authentic comfort. We design every detail
        to turn your stay into a memorable escape.
      </Text>

      <View style={styles.text}>
        <Text style={styles.p}>
          At Grand Azure, we believe in more than just accommodation, we create unforgettable
          experiences. Nestled in a serene coastal location, our hotel blends elegant design, warm
          hospitality, and world-class service to offer a stay that’s as relaxing as it is refined.
        </Text>
        <Text style={styles.p}>
          Whether you’re visiting for leisure or business, our thoughtfully curated spaces,
          exceptional amenities, and attention to detail ensure your comfort from check-in to
          check-out. From ocean-view suites to signature dining and personalized guest services,
          Grand Azure is where timeless luxury meets modern ease.
        </Text>
        <Text style={styles.closing}>
          Come experience the art of hospitality – only at Grand Azure.
        </Text>
      </View>

      <Image
        source={require('../../../assets/images/about_section.jpg')}
        resizeMode="cover"
        style={{ width: imgW, height: imgW * RATIO, borderRadius: 12, marginTop: 32 }}
        accessibilityLabel="Grand Azure Hotel Pool Area"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { backgroundColor: '#fff', paddingHorizontal: PAD, paddingVertical: 48 },
  title: { fontSize: 36, fontWeight: '500', color: '#282828', textAlign: 'center', marginBottom: 12 },
  intro: { fontSize: 14, color: '#808080', lineHeight: 22, textAlign: 'center', marginBottom: 32 },
  text: { gap: 16 },
  p: { fontSize: 16, color: '#1E1E1E', lineHeight: 26 },
  closing: { fontSize: 16, fontWeight: '500', fontStyle: 'italic', color: '#282828', lineHeight: 26, paddingTop: 4 },
});