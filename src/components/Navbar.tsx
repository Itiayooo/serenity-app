import { useState } from 'react';
import { View, Text, Image, Pressable, Modal, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/lib/auth';

const BAND = 'rgba(0,0,0,0.45)';
const GOLD = '#b68b47';

const formatName = (name?: string) =>
    (name ?? '')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const insets = useSafeAreaInsets();
    const { user, logout } = useAuth();
    const [open, setOpen] = useState(false);

    const links = [
        { name: 'Home', path: '/' },
        { name: 'About Us', path: '/about' },
        { name: 'Rooms', path: '/search' },
        ...(user ? [{ name: 'Settings', path: '/settings' }] : []),
    ];

    // const links = [
    //     { name: 'Home', path: '/' },
    //     { name: 'About Us', path: '/about' },
    //     { name: 'Contact', path: '/contact' },
    //     { name: 'Rooms', path: '/search' },
    //     { name: 'Settings', path: '/settings' },
    // ];

    function go(path: string) {
        setOpen(false);
        if (path === '/') router.navigate('/');
        else router.push(path as any);
    }

    async function onLogout() {
        setOpen(false);
        await logout();
        router.navigate('/');
    }

    const logo = (
        <Image
            source={require('../../assets/images/GrandAzureLogo.png')}
            style={user ? styles.logoSmall : styles.logo}
            resizeMode="contain"
        />
    );

    const burger = (
        <Pressable style={styles.burger} onPress={() => setOpen(true)} accessibilityLabel="Open menu">
            <View style={styles.line} />
            <View style={styles.line} />
            <View style={styles.line} />
        </Pressable>
    );

    return (
        <View style={styles.container} pointerEvents="box-none">
            <View style={{ height: insets.top, backgroundColor: BAND }} />

            {user ? (
                <View style={styles.loggedIn}>
                    <View style={styles.pill}>
                        <Pressable onPress={() => go('/')}>{logo}</Pressable>
                        {burger}
                    </View>
                    <View style={styles.greeting}>
                        <Text style={styles.greetText}>
                            Hello, <Text style={styles.greetName}>{formatName(user.name)}</Text>
                        </Text>
                        <Text style={styles.divider}>|</Text>
                        <Pressable onPress={onLogout} hitSlop={8}>
                            <Text style={styles.logout}>Logout</Text>
                        </Pressable>
                    </View>
                </View>
            ) : (
                <View style={styles.bar}>
                    <Pressable onPress={() => go('/')}>{logo}</Pressable>
                    {burger}
                </View>
            )}

            <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
                <View
                    style={[
                        styles.menu,
                        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
                    ]}
                >
                    <Pressable style={styles.close} onPress={() => setOpen(false)} hitSlop={10}>
                        <Text style={styles.closeText}>✕</Text>
                    </Pressable>

                    <View style={{ marginTop: 56 }}>
                        <Text style={styles.menuLabel}>NAVIGATION</Text>
                        {links.map((l) => (
                            <Pressable key={l.name} onPress={() => go(l.path)}>
                                <Text style={[styles.link, pathname === l.path && styles.linkActive]}>
                                    {l.name}
                                </Text>
                            </Pressable>
                        ))}
                    </View>

                    <View style={styles.menuBottom}>
                        {user ? (
                            <Pressable style={styles.logoutBtn} onPress={onLogout}>
                                <Text style={styles.logoutBtnText}>Logout ({user.name})</Text>
                            </Pressable>
                        ) : (
                            <View style={{ flexDirection: 'row', gap: 12 }}>
                                <Pressable style={styles.signIn} onPress={() => go('/login')}>
                                    <Text style={styles.signInText}>SIGN IN</Text>
                                </Pressable>
                                <Pressable style={styles.register} onPress={() => go('/register')}>
                                    <Text style={styles.registerText}>REGISTER</Text>
                                </Pressable>
                            </View>
                        )}
                        <Text style={styles.footerText}>Grand Azure Luxury Hotel & Suites</Text>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
    bar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: BAND,
    },
    logo: { width: 120, height: 40 },
    logoSmall: { width: 70, height: 30 },
    burger: {
        width: 34,
        height: 34,
        borderRadius: 17,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.4)',
        backgroundColor: 'rgba(0,0,0,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
    },
    line: { width: 14, height: 1, backgroundColor: '#fff' },

    loggedIn: { alignItems: 'center', paddingTop: 8, paddingHorizontal: 16 },
    pill: {
        width: '100%',
        maxWidth: 477,
        height: 46,
        borderRadius: 999,
        backgroundColor: 'rgba(94,92,92,0.75)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    greeting: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 8,
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderRadius: 999,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    greetText: { color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: '500' },
    greetName: { color: GOLD, fontWeight: '600' },
    divider: { color: 'rgba(255,255,255,0.3)', fontSize: 10 },
    logout: { color: 'rgba(255,255,255,0.7)', fontSize: 10 },

    menu: {
        flex: 1,
        backgroundColor: 'rgba(13,12,11,0.96)',
        paddingHorizontal: 32,
        justifyContent: 'space-between',
    },
    close: { position: 'absolute', right: 24, top: 56 },
    closeText: { color: '#fff', fontSize: 22 },
    menuLabel: { color: GOLD, fontSize: 11, letterSpacing: 2.5, fontWeight: '600', marginBottom: 20 },
    link: { color: 'rgba(255,255,255,0.9)', fontSize: 26, fontWeight: '300', marginBottom: 22 },
    linkActive: { color: GOLD },
    menuBottom: { gap: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 24 },
    logoutBtn: {
        borderWidth: 1,
        borderColor: 'rgba(239,68,68,0.5)',
        backgroundColor: 'rgba(239,68,68,0.1)',
        borderRadius: 999,
        paddingVertical: 14,
        alignItems: 'center',
    },
    logoutBtnText: { color: '#fecaca', fontSize: 12, fontWeight: '500' },
    signIn: {
        flex: 1,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.25)',
        borderRadius: 999,
        paddingVertical: 14,
        alignItems: 'center',
    },
    signInText: { color: 'rgba(255,255,255,0.9)', fontSize: 12, letterSpacing: 1.5 },
    register: { flex: 1, backgroundColor: GOLD, borderRadius: 999, paddingVertical: 14, alignItems: 'center' },
    registerText: { color: '#fff', fontSize: 12, letterSpacing: 1.5 },
    footerText: { color: 'rgba(255,255,255,0.4)', fontSize: 12, textAlign: 'center' },
});