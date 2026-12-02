import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    View, Text, Image, ScrollView, Pressable, TextInput, TextInputProps,
    ActivityIndicator, Alert, Modal, StyleSheet,
} from 'react-native';
import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Navbar from '@/components/Navbar';
import Footer from '@/components/landing/Footer';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Booking, naira, fmtDate } from '@/lib/types';

const TABS = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'orders', label: 'Orders & Reservations' },
    { key: 'account', label: 'Account Details' },
];

const STATUS: Record<string, { label: string; bg: string; fg: string }> = {
    pending: { label: 'Pending', bg: '#fef9c3', fg: '#a16207' },
    confirmed: { label: 'Upcoming', bg: '#dbeafe', fg: '#1d4ed8' },
    'checked-in': { label: "You've Checked In", bg: '#dcfce7', fg: '#15803d' },
    'checked-out': { label: "You've Checked Out", bg: '#e5e7eb', fg: '#4b5563' },
    cancelled: { label: 'Cancelled', bg: '#fee2e2', fg: '#b91c1c' },
};

const validTab = (t?: string) => (TABS.some((x) => x.key === t) ? (t as string) : 'dashboard');

function Field({ label, hint, ...rest }: TextInputProps & { label: string; hint?: string }) {
    return (
        <View style={{ gap: 4 }}>
            <Text style={s.label}>{label}</Text>
            <TextInput {...rest} placeholderTextColor="#9ca3af" style={s.input} />
            {hint ? <Text style={s.hint}>{hint}</Text> : null}
        </View>
    );
}

export default function Settings() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { tab } = useLocalSearchParams<{ tab?: string }>();
    const { user, loading: authLoading, logout, updateUser } = useAuth();

    const [activeTab, setActiveTab] = useState(validTab(tab));
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loadingBookings, setLoadingBookings] = useState(true);
    const [cancellingId, setCancellingId] = useState<string | null>(null);
    const [showLogout, setShowLogout] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        firstName: '', lastName: '', displayName: '', email: '',
        currentPassword: '', newPassword: '', confirmPassword: '',
    });

    useEffect(() => {
        setActiveTab(validTab(tab));
    }, [tab]);

    useEffect(() => {
        if (!user) return;
        const parts = (user.name || '').split(' ');
        setForm((p) => ({
            ...p,
            firstName: parts[0] || '',
            lastName: parts.slice(1).join(' '),
            displayName: user.name || '',
            email: user.email || '',
        }));
    }, [user]);

    const load = useCallback(async () => {
        try {
            const data: any = await api('/bookings/my');
            const list: Booking[] = Array.isArray(data) ? data : data.bookings ?? [];
            list.sort(
                (a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
            );
            setBookings(list);
        } catch {
            // keep whatever we had
        } finally {
            setLoadingBookings(false);
        }
    }, []);

    useEffect(() => {
        if (user) load();
    }, [user?.id, load]);

    const totalSpent = useMemo(
        () =>
            bookings
                .filter((b) => b.status !== 'cancelled')
                .reduce((acc, b) => acc + (Number(b.totalPrice) || 0), 0),
        [bookings]
    );

    const { tier, support } = useMemo(() => {
        if (totalSpent >= 1000000) return { tier: 'Azure VIP', support: 'Priority 24/7' };
        if (totalSpent >= 500000) return { tier: 'Gold VIP', support: 'Priority 24/7' };
        if (totalSpent >= 200000) return { tier: 'Silver Guest', support: 'Standard' };
        return { tier: 'Member', support: 'Standard' };
    }, [totalSpent]);

    function confirmCancel(b: Booking) {
        Alert.alert(
            'Cancel reservation',
            'Are you sure you want to cancel this reservation? Refund requests may be subject to the hotel’s cancellation policy. Please contact us through the appropriate support channels for assistance with your refund.',
            [
                { text: 'Keep it', style: 'cancel' },
                {
                    text: 'Cancel reservation',
                    style: 'destructive',
                    onPress: async () => {
                        setCancellingId(b._id);
                        try {
                            await api(`/bookings/${b._id}/cancel`, { method: 'PATCH' });
                            await load();
                        } catch (e: any) {
                            Alert.alert('Could not cancel', e.message);
                        } finally {
                            setCancellingId(null);
                        }
                    },
                },
            ]
        );
    }

    async function onSave() {
        if (form.newPassword && form.newPassword !== form.confirmPassword) {
            Alert.alert('New passwords do not match.');
            return;
        }
        setSaving(true);
        try {
            const data: any = await api('/users/profile', {
                method: 'PUT',
                body: JSON.stringify({
                    name: form.displayName || `${form.firstName} ${form.lastName}`.trim(),
                    email: form.email.trim(),
                    currentPassword: form.currentPassword || undefined,
                    newPassword: form.newPassword || undefined,
                }),
            });
            updateUser(data.user);
            Alert.alert('Account details updated successfully.');
            setForm((p) => ({ ...p, currentPassword: '', newPassword: '', confirmPassword: '' }));
        } catch (e: any) {
            Alert.alert('Could not update account', e.message);
        } finally {
            setSaving(false);
        }
    }

    async function onLogout() {
        setLoggingOut(true);
        setShowLogout(false);
        router.replace('/');
        await logout();
    }

    if (authLoading) {
        return (
            <View style={s.center}>
                <Stack.Screen options={{ headerShown: false }} />
                <ActivityIndicator size="large" color="#8C6D46" />
            </View>
        );
    }

    if (!user) return loggingOut ? null : <Redirect href="/login" />;

    return (
        <View style={{ flex: 1, backgroundColor: '#FAF9F6' }}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="light" />
            <ScrollView keyboardShouldPersistTaps="handled">
                <View style={{ paddingTop: insets.top + 110, paddingHorizontal: 16 }}>
                    <View style={s.headerImgWrap}>
                        <Image
                            source={{
                                uri: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200',
                            }}
                            style={s.headerImg}
                        />
                        <View style={s.headerDim} />
                    </View>
                </View>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={s.tabs}
                >
                    {TABS.map((t) => (
                        <Pressable
                            key={t.key}
                            style={[s.tab, activeTab === t.key && s.tabActive]}
                            onPress={() => setActiveTab(t.key)}
                        >
                            <Text style={[s.tabText, activeTab === t.key && s.tabTextActive]}>
                                {t.label.toUpperCase()}
                            </Text>
                        </Pressable>
                    ))}
                    <Pressable style={s.tab} onPress={() => setShowLogout(true)}>
                        <Text style={[s.tabText, { color: '#dc2626' }]}>LOG OUT</Text>
                    </Pressable>
                </ScrollView>

                <View style={s.card}>
                    {activeTab === 'dashboard' && (
                        <View style={{ gap: 16 }}>
                            <View>
                                <Text style={s.h2}>Welcome back, {user.name || 'Valued Guest'}</Text>
                                <Text style={s.sub}>
                                    From your account dashboard you can view your recent reservations and edit your
                                    account profile.
                                </Text>
                            </View>

                            <View style={s.stats}>
                                <View style={s.stat}>
                                    <Text style={s.statLabel}>TOTAL BOOKINGS</Text>
                                    <Text style={s.statValue}>{bookings.length}</Text>
                                </View>
                                <View style={s.stat}>
                                    <Text style={s.statLabel}>TOTAL SPENT</Text>
                                    <Text style={s.statValue}>{naira(totalSpent)}</Text>
                                </View>
                                <View style={s.stat}>
                                    <Text style={s.statLabel}>MEMBERSHIP TIER</Text>
                                    <Text style={[s.statValue, { color: '#8C6D46' }]}>{tier}</Text>
                                </View>
                                <View style={s.stat}>
                                    <Text style={s.statLabel}>SUPPORT STATUS</Text>
                                    <Text style={s.statValue}>{support}</Text>
                                </View>
                            </View>

                            {bookings.length > 0 && (
                                <View style={s.latestWrap}>
                                    <Text style={s.latestTitle}>LATEST RESERVATION</Text>
                                    <View style={s.latest}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={s.roomName}>{bookings[0].roomType?.name || 'Luxury Suite'}</Text>
                                            <Text style={s.meta}>
                                                Reference: #{bookings[0].paymentReference || bookings[0]._id}
                                            </Text>
                                        </View>
                                        <Pressable style={s.smallBtn} onPress={() => setActiveTab('orders')}>
                                            <Text style={s.smallBtnText}>View Orders</Text>
                                        </Pressable>
                                    </View>
                                </View>
                            )}
                        </View>
                    )}

                    {activeTab === 'orders' && (
                        <View>
                            <Text style={[s.h2, s.divider]}>Reservation History</Text>
                            {loadingBookings ? (
                                <ActivityIndicator color="#8C6D46" style={{ marginVertical: 32 }} />
                            ) : bookings.length === 0 ? (
                                <Text style={s.empty}>No previous bookings found.</Text>
                            ) : (
                                <View style={{ gap: 16 }}>
                                    {bookings.map((o) => {
                                        const st = STATUS[o.status] ?? STATUS.pending;
                                        const canCancel = o.status === 'pending' || o.status === 'confirmed';
                                        return (
                                            <View key={o._id} style={s.order}>
                                                <View style={s.orderTop}>
                                                    <Text style={s.metaSmall}>
                                                        Order <Text style={s.bold}>#{o._id}</Text>
                                                    </Text>
                                                    {o.createdAt ? (
                                                        <Text style={s.metaSmall}>Placed on: {fmtDate(o.createdAt)}</Text>
                                                    ) : null}
                                                </View>

                                                <View style={s.orderMid}>
                                                    <View style={{ flex: 1, gap: 2 }}>
                                                        <Text style={s.roomName}>{o.roomType?.name || 'Room Stay'}</Text>
                                                        <Text style={s.meta}>
                                                            Dates: {fmtDate(o.checkIn)} to {fmtDate(o.checkOut)}
                                                        </Text>
                                                        <Text style={s.meta}>Guests: {o.guests} Guest(s)</Text>
                                                        {o.physicalRoom?.roomNumber ? (
                                                            <Text style={s.meta}>Room: {o.physicalRoom.roomNumber}</Text>
                                                        ) : null}
                                                    </View>
                                                    <View style={{ alignItems: 'flex-end' }}>
                                                        <Text style={s.totalLabel}>TOTAL</Text>
                                                        <Text style={s.totalValue}>{naira(o.totalPrice)}</Text>
                                                    </View>
                                                </View>

                                                <View style={s.orderBottom}>
                                                    <View style={[s.badge, { backgroundColor: st.bg }]}>
                                                        <Text style={[s.badgeText, { color: st.fg }]}>{st.label}</Text>
                                                    </View>
                                                    {canCancel && (
                                                        <Pressable
                                                            onPress={() => confirmCancel(o)}
                                                            disabled={cancellingId === o._id}
                                                            hitSlop={8}
                                                        >
                                                            {cancellingId === o._id ? (
                                                                <ActivityIndicator color="#dc2626" />
                                                            ) : (
                                                                <Text style={s.cancel}>Cancel Reservation</Text>
                                                            )}
                                                        </Pressable>
                                                    )}
                                                </View>
                                            </View>
                                        );
                                    })}
                                </View>
                            )}
                        </View>
                    )}

                    {activeTab === 'account' && (
                        <View style={{ gap: 14 }}>
                            <Text style={[s.h2, s.divider]}>Account Details</Text>
                            <Field
                                label="First Name *"
                                value={form.firstName}
                                onChangeText={(v) => setForm({ ...form, firstName: v })}
                            />
                            <Field
                                label="Last Name *"
                                value={form.lastName}
                                onChangeText={(v) => setForm({ ...form, lastName: v })}
                            />
                            <Field
                                label="Display Name *"
                                hint="This is how your name will be displayed in account communications."
                                value={form.displayName}
                                onChangeText={(v) => setForm({ ...form, displayName: v })}
                            />
                            <Field
                                label="Email Address *"
                                autoCapitalize="none"
                                keyboardType="email-address"
                                value={form.email}
                                onChangeText={(v) => setForm({ ...form, email: v })}
                            />

                            <View style={s.pwBlock}>
                                <Text style={s.h3}>Password Change</Text>
                                <Field
                                    label="Current Password (leave blank to leave unchanged)"
                                    secureTextEntry
                                    value={form.currentPassword}
                                    onChangeText={(v) => setForm({ ...form, currentPassword: v })}
                                />
                                <Field
                                    label="New Password (leave blank to leave unchanged)"
                                    secureTextEntry
                                    value={form.newPassword}
                                    onChangeText={(v) => setForm({ ...form, newPassword: v })}
                                />
                                <Field
                                    label="Confirm New Password"
                                    secureTextEntry
                                    value={form.confirmPassword}
                                    onChangeText={(v) => setForm({ ...form, confirmPassword: v })}
                                />
                            </View>

                            <Pressable style={[s.save, saving && { opacity: 0.5 }]} onPress={onSave} disabled={saving}>
                                {saving ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={s.saveText}>Save Changes</Text>
                                )}
                            </Pressable>
                        </View>
                    )}
                </View>

                <Footer />
            </ScrollView>
            <Navbar />

            <Modal visible={showLogout} transparent animationType="fade" onRequestClose={() => setShowLogout(false)}>
                <View style={s.overlay}>
                    <View style={s.modal}>
                        <View style={s.modalIcon}>
                            <MaterialCommunityIcons name="logout" size={32} color="#8C6D46" />
                        </View>
                        <Text style={s.modalTitle}>Already Leaving?</Text>
                        <Text style={s.modalText}>
                            Thank you for staying with Grand Azure. We hope to see you again soon.
                        </Text>
                        <Pressable style={s.modalBtn} onPress={onLogout}>
                            <Text style={s.modalBtnText}>Log Out</Text>
                        </Pressable>
                        <Pressable onPress={() => setShowLogout(false)} hitSlop={10}>
                            <Text style={s.modalNo}>No</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const s = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    headerImgWrap: { height: 200, borderRadius: 24, overflow: 'hidden' },
    headerImg: { width: '100%', height: '100%' },
    headerDim: {
        ...StyleSheet.absoluteFill,
        backgroundColor: 'rgba(0,0,0,0.2)',
    },

    tabs: { paddingHorizontal: 16, paddingVertical: 16, gap: 6 },
    tab: { paddingHorizontal: 14, paddingVertical: 11, borderRadius: 8 },
    tabActive: { backgroundColor: '#8C6D46' },
    tabText: { fontSize: 11, letterSpacing: 1, fontWeight: '500', color: '#6b7280' },
    tabTextActive: { color: '#fff' },

    card: {
        backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 32, padding: 20,
        borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6',
    },
    h2: { fontSize: 19, fontWeight: '500', color: '#111827' },
    h3: { fontSize: 14, fontWeight: '500', color: '#111827' },
    divider: { borderBottomWidth: 1, borderBottomColor: '#f3f4f6', paddingBottom: 12, marginBottom: 16 },
    sub: { fontSize: 13, color: '#6b7280', fontWeight: '300', lineHeight: 20, marginTop: 4 },

    stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    stat: {
        width: '47.5%', backgroundColor: '#FAF9F6', borderRadius: 12, padding: 14,
        borderWidth: 1, borderColor: '#f3f4f6', gap: 4,
    },
    statLabel: { fontSize: 10, letterSpacing: 1, color: '#9ca3af', fontWeight: '500' },
    statValue: { fontSize: 18, fontWeight: '600', color: '#111827' },

    latestWrap: { borderTopWidth: 1, borderTopColor: '#f3f4f6', paddingTop: 16, gap: 10 },
    latestTitle: { fontSize: 12, letterSpacing: 1, fontWeight: '500', color: '#111827' },
    latest: {
        backgroundColor: '#F5F5F3', borderRadius: 12, padding: 14,
        flexDirection: 'row', alignItems: 'center', gap: 12,
    },
    smallBtn: { backgroundColor: '#8C6D46', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 14 },
    smallBtnText: { color: '#fff', fontSize: 12 },

    empty: { textAlign: 'center', color: '#6b7280', paddingVertical: 32, fontSize: 13 },
    order: {
        borderWidth: 1, borderColor: '#f3f4f6', borderRadius: 12, padding: 16,
        backgroundColor: '#FAF9F6', gap: 14,
    },
    orderTop: {
        borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.08)', paddingBottom: 10, gap: 2,
    },
    orderMid: { flexDirection: 'row', gap: 12 },
    orderBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    roomName: { fontSize: 14, fontWeight: '500', color: '#111827' },
    meta: { fontSize: 12, color: '#6b7280', fontWeight: '300' },
    metaSmall: { fontSize: 11, color: '#6b7280' },
    bold: { fontWeight: '600', color: '#111827' },
    totalLabel: { fontSize: 10, fontWeight: '500', color: '#6b7280' },
    totalValue: { fontSize: 16, fontWeight: '600', color: '#8C6D46' },
    badge: { borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 },
    badgeText: { fontSize: 11, fontWeight: '500' },
    cancel: { color: '#dc2626', fontSize: 12, fontWeight: '500' },

    label: { fontSize: 12, color: '#4b5563' },
    hint: { fontSize: 11, color: '#9ca3af', fontWeight: '300' },
    input: {
        backgroundColor: '#F5F5F3', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 11,
        fontSize: 14, color: '#111827',
    },
    pwBlock: { borderTopWidth: 1, borderTopColor: '#f3f4f6', paddingTop: 16, gap: 14, marginTop: 4 },
    save: { backgroundColor: '#8C6D46', borderRadius: 8, paddingVertical: 13, alignItems: 'center', marginTop: 8 },
    saveText: { color: '#fff', fontSize: 14, fontWeight: '500' },

    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 16 },
    modal: { backgroundColor: '#fff', borderRadius: 24, padding: 32, alignItems: 'center' },
    modalIcon: {
        width: 80, height: 80, borderRadius: 40, backgroundColor: '#F5F2EC',
        alignItems: 'center', justifyContent: 'center', marginBottom: 20,
    },
    modalTitle: { fontSize: 20, fontWeight: '500', color: '#8C6D46', marginBottom: 8 },
    modalText: { fontSize: 12, color: '#6b7280', fontWeight: '300', lineHeight: 19, textAlign: 'center', marginBottom: 28 },
    modalBtn: { width: '100%', backgroundColor: '#8C6D46', borderRadius: 999, paddingVertical: 14, alignItems: 'center' },
    modalBtnText: { color: '#fff', fontSize: 12, fontWeight: '500' },
    modalNo: { color: '#8C6D46', fontSize: 12, fontWeight: '500', marginTop: 16 },
});