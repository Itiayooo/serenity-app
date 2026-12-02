import { ReactNode } from 'react';
import { ImageBackground, ImageSourcePropType, View, Text, useWindowDimensions, StyleSheet } from 'react-native';

type Props = {
    source: ImageSourcePropType;
    title: string;
    description: string;
    children?: ReactNode;
};

export default function PageHero({ source, title, description, children }: Props) {
    const { height } = useWindowDimensions();
    return (
        <ImageBackground source={source} style={[styles.hero, { minHeight: height }, !children && { justifyContent: 'center' }]}>
            <View style={styles.overlay} />
            <View style={styles.textBlock}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.desc}>{description}</Text>
            </View>
            {children}
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    hero: { justifyContent: 'space-between', paddingTop: 140, paddingBottom: 20, paddingHorizontal: 16 },
    overlay: {
        ...StyleSheet.absoluteFill,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    textBlock: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 8 },
    title: { color: '#fff', fontSize: 36, fontWeight: '500', lineHeight: 42, textAlign: 'center' },
    desc: {
        color: 'rgba(255,255,255,0.85)', fontSize: 15, fontWeight: '300',
        lineHeight: 24, textAlign: 'center', marginTop: 16,
    },
});