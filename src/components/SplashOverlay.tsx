import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';

const BROWN = '#59482B';
const GOLD = '#b68b47';
const CREAM = '#E0D8CC';

export default function SplashOverlay({ onDone }: { onDone: () => void }) {
    const logo = useRef(new Animated.Value(0)).current;
    const line = useRef(new Animated.Value(0)).current;
    const tag = useRef(new Animated.Value(0)).current;
    const out = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.sequence([
            Animated.timing(logo, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            Animated.timing(line, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            Animated.timing(tag, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.delay(700),
            Animated.timing(out, { toValue: 0, duration: 400, useNativeDriver: true }),
        ]).start(() => onDone());
    }, []);

    return (
        <Animated.View style={[styles.wrap, { opacity: out }]} pointerEvents="auto">
            <Animated.View
                style={{
                    opacity: logo,
                    transform: [{ translateY: logo.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
                }}
            >
                <Image
                    source={require('../../assets/images/logo-ii.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </Animated.View>

            <Animated.View style={[styles.line, { transform: [{ scaleX: line }] }]} />

            <Animated.Text style={[styles.tag, { opacity: tag }]}>
                COMFORT · LUXURY · SERENITY
            </Animated.Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: BROWN,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        elevation: 1000,
    },
    logo: { width: 200, height: 200 },
    line: { width: 64, height: 2, backgroundColor: GOLD, marginTop: 8 },
    tag: { color: CREAM, fontSize: 11, letterSpacing: 3, marginTop: 20 },
});