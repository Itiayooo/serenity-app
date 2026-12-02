import { useEffect, useState } from 'react';
import {
    View, Text, Image, TextInput, TextInputProps, ScrollView, Pressable,
    ActivityIndicator, Modal, KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePaystack } from 'react-native-paystack-webview';
import Navbar from '@/components/Navbar';
import Footer from '@/components/landing/Footer';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Room, naira, fmtDate, nightsBetween, toYMD } from '@/lib/types';

const NOTICE_MS = 3000; // how long the test-mode notice shows before Paystack opens

const cap = (name?: string) =>
    (name ?? '')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');

function Field({ label, ...rest }: TextInputProps & { label: string }) {
    return (
        <View style={{ gap: 4 }}>
            <Text style={s.label}>{label}</Text>
            <TextInput {...rest} placeholderTextColor="#9ca3af" style={s.input} />
        </View>
    );
}

export default function Checkout() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const { popup } = usePaystack();
    const { id, checkIn, checkOut, guests } = useLocalSearchParams<{
        id: string;
        checkIn?: string;
        checkOut?: string;
        guests?: string;
    }>();

    const [room, setRoom] = useState<Room | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');

    const [showNotice, setShowNotice] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [paidRef, setPaidRef] = useState<string | null>(null);
    const [noRoom, setNoRoom] = useState(false);

    // load the room again so the price comes from the server
    useEffect(() => {
        api<Room>(`/rooms/${id}`)
            .then(setRoom)
            .catch((e) => setLoadError(e.message))
            .finally(() => setLoading(false));
    }, [id]);

    // prefill the form if the user is logged in
    useEffect(() => {
        if (!user) return;
        const [first, ...rest] = cap(user.name).split(' ');
        setFirstName((v) => v || first || '');
        setLastName((v) => v || rest.join(' '));
        setEmail((v) => v || user.email || '');
        setPhone((v) => v || user.phone || '');
    }, [user]);

    if (loading) {
        return (
            <View style={s.center}>
                <Stack.Screen options={{ headerShown: false }} />
                <ActivityIndicator size="large" color="#8C6D46" />
            </View>
        );
    }

    if (loadError || !room || !checkIn || !checkOut || !guests) {
        return (
            <View style={s.center}>
                <Stack.Screen options={{ headerShown: false }} />
                <Text style={s.errorText}>
                    {loadError || 'No booking information found. Go back and pick your dates.'}
                </Text>
                <Pressable style={s.pay} onPress={() => router.replace('/search')}>
                    <Text style={s.payText}>Back to Rooms</Text>
                </Pressable>
            </View>
        );
    }

    const nights = nightsBetween(checkIn, checkOut);
    const guestCount = Number(guests);
    const total = room.pricePerNight * nights;
    const isHighValue = total > 500000;

    async function createBooking(reference: string) {
        setSubmitting(true);
        setError('');
        try {
            const res: any = await api('/bookings', {
                method: 'POST',
                body: JSON.stringify({
                    roomType: room!._id,
                    checkIn,
                    checkOut,
                    guests: guestCount,
                    totalPrice: total,
                    paymentReference: reference,
                    guestDetails: {
                        firstName: firstName.trim(),
                        lastName: lastName.trim(),
                        email: email.trim(),
                        phone: phone.trim(),
                    },
                }),
            });
            router.replace({
                pathname: '/receipt',
                params: { data: JSON.stringify({ ...res, _roomName: room!.name }) },
            });
        } catch (e: any) {
            setPaidRef(reference);
            if (e.status === 409) {
                setNoRoom(true);
                setError(
                    `No room of this type was left after payment. Contact the hotel with your payment reference: ${reference}`
                );
            } else {
                setError(
                    `Payment went through but the booking was not saved (${e.message}). Tap Retry. Payment reference: ${reference}`
                );
            }
        } finally {
            setSubmitting(false);
        }
    }

    function startPayment() {
        const reference = String(Date.now());
        popup.checkout({
            email: email.trim(),
            amount: total,
            reference,
            onSuccess: () => createBooking(reference),
            onCancel: () => setError('Payment cancelled'),
            onError: (err: any) =>
                setError(
                    isHighValue
                        ? "Payment didn't go through. Paystack's test mode can fail above ₦500,000. Try a smaller test amount, or use the bank transfer option."
                        : 'Payment error: ' + (err?.message ?? 'please try again')
                ),
        });
    }

    function onPay() {
        setError('');
        if (checkIn! < toYMD(new Date())) return setError('Check-in cannot be in the past');
        if (nights < 1) return setError('Check-out must be after check-in');
        if (guestCount > room!.capacity) return setError(`This room takes up to ${room!.capacity} guests`);
        if (!firstName.trim() || !lastName.trim()) return setError('Enter your first and last name');
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email');
        if (phone.replace(/\D/g, '').length < 7) return setError('Enter a valid phone number');

        setShowNotice(true);
        setTimeout(() => {
            setShowNotice(false);
            setTimeout(startPayment, 300); // let the notice close before Paystack opens
        }, NOTICE_MS);
    }

    const disabled = submitting || showNotice || noRoom;

    return (
        <View style={{ flex: 1, backgroundColor: '#FAF9F6' }}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="light" />
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView keyboardShouldPersistTaps="handled">
                    <View style={{ paddingTop: insets.top + 110, paddingHorizontal: 16, paddingBottom: 40 }}>
                        <Text style={s.title}>Confirm Reservation & Pay</Text>

                        <View style={s.formCard}>
                            <Text style={[s.h2, s.divider]}>Guest Details</Text>
                            <View style={{ gap: 14 }}>
                                <Field label="First Name *" placeholder="Jon" value={firstName} onChangeText={setFirstName} />
                                <Field label="Last Name *" placeholder="Snow" value={lastName} onChangeText={setLastName} />
                                <Field
                                    label="Email Address *"
                                    placeholder="jon.snow@example.com"
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                    value={email}
                                    onChangeText={setEmail}
                                />
                                <Field
                                    label="Phone Number *"
                                    placeholder="+234 800 000 0000"
                                    keyboardType="phone-pad"
                                    value={phone}
                                    onChangeText={setPhone}
                                />
                            </View>

                            {!user && (
                                <Pressable onPress={() => router.push('/login')} style={{ marginTop: 14 }}>
                                    <Text style={s.loginHint}>
                                        Log in to prefill this form and see the booking under Settings.
                                    </Text>
                                </Pressable>
                            )}

                            {error ? <Text style={s.errorText}>{error}</Text> : null}

                            <Pressable
                                style={[s.pay, disabled && { opacity: 0.5 }]}
                                onPress={paidRef ? () => createBooking(paidRef) : onPay}
                                disabled={disabled}
                            >
                                {submitting ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={s.payText}>
                                        {paidRef ? 'Retry booking' : `Pay ${naira(total)} via Paystack`}
                                    </Text>
                                )}
                            </Pressable>
                        </View>

                        <View style={s.summary}>
                            <Text style={s.summaryTitle}>BOOKING SUMMARY</Text>

                            <View style={s.roomRow}>
                                {room.images?.[0] ? (
                                    <Image source={{ uri: room.images[0] }} style={s.roomImg} />
                                ) : (
                                    <View style={[s.roomImg, { backgroundColor: '#d9d4ca' }]} />
                                )}
                                <View style={{ flex: 1 }}>
                                    <Text style={s.roomName}>{room.name}</Text>
                                    <Text style={s.roomMeta}>{room.bedType} Bed</Text>
                                </View>
                            </View>

                            <View style={s.rows}>
                                <View style={s.row}>
                                    <Text style={s.rowLabel}>Check-In:</Text>
                                    <Text style={s.rowValue}>{fmtDate(checkIn)}</Text>
                                </View>
                                <View style={s.row}>
                                    <Text style={s.rowLabel}>Check-Out:</Text>
                                    <Text style={s.rowValue}>{fmtDate(checkOut)}</Text>
                                </View>
                                <View style={s.row}>
                                    <Text style={s.rowLabel}>Duration:</Text>
                                    <Text style={s.rowValue}>
                                        {nights} {nights === 1 ? 'Night' : 'Nights'}
                                    </Text>
                                </View>
                                <View style={s.row}>
                                    <Text style={s.rowLabel}>Guests:</Text>
                                    <Text style={s.rowValue}>{guestCount} Guest(s)</Text>
                                </View>
                            </View>

                            <View style={s.totalRow}>
                                <Text style={s.totalLabel}>Total Cost</Text>
                                <Text style={s.total}>{naira(total)}</Text>
                            </View>
                        </View>
                    </View>

                    <Footer />
                </ScrollView>
            </KeyboardAvoidingView>
            <Navbar />

            <Modal visible={showNotice} transparent animationType="none">
                <View style={s.overlay}>
                    <View style={s.notice}>
                        <ActivityIndicator size="large" color="#7B623C" />
                        <Text style={s.noticeTitle}>
                            {isHighValue ? 'Heads up before you pay' : 'Test Mode Active'}
                        </Text>
                        <Text style={s.noticeText}>
                            {isHighValue
                                ? "This total exceeds ₦500,000. Paystack's test mode can occasionally decline high card transactions. Use the bank transfer option inside the popup if it fails."
                                : "No real charges will be made. This environment operates on Paystack's test gateway for demo purposes."}
                        </Text>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const s = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, padding: 24 },
    title: { fontSize: 26, fontWeight: '500', color: '#111827', marginBottom: 24 },

    formCard: {
        backgroundColor: '#fff', borderRadius: 16, padding: 20,
        borderWidth: 1, borderColor: '#f3f4f6',
    },
    h2: { fontSize: 18, fontWeight: '500', color: '#111827' },
    divider: { borderBottomWidth: 1, borderBottomColor: '#f3f4f6', paddingBottom: 12, marginBottom: 16 },
    label: { fontSize: 12, color: '#4b5563' },
    input: {
        backgroundColor: '#F5F5F3', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 11,
        fontSize: 14, color: '#111827',
    },
    loginHint: { color: '#8C6D46', fontSize: 12 },
    errorText: { color: '#dc2626', fontSize: 13, marginTop: 14, lineHeight: 19 },
    pay: {
        backgroundColor: '#8C6D46', borderRadius: 8, paddingVertical: 14,
        alignItems: 'center', marginTop: 24, paddingHorizontal: 24,
    },
    payText: { color: '#fff', fontSize: 14, fontWeight: '500' },

    summary: { backgroundColor: '#EFECE6', borderRadius: 16, padding: 20, marginTop: 24, gap: 18 },
    summaryTitle: {
        fontSize: 15, fontWeight: '500', color: '#111827', letterSpacing: 1.2,
        borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.12)', paddingBottom: 12,
    },
    roomRow: { flexDirection: 'row', gap: 16, alignItems: 'center' },
    roomImg: { width: 80, height: 80, borderRadius: 8 },
    roomName: { fontSize: 14, fontWeight: '500', color: '#111827' },
    roomMeta: { fontSize: 12, color: '#6b7280', fontWeight: '300', marginTop: 2 },
    rows: {
        gap: 8, borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'rgba(0,0,0,0.12)', paddingVertical: 16,
    },
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    rowLabel: { fontSize: 13, color: '#4b5563', fontWeight: '300' },
    rowValue: { fontSize: 13, color: '#111827', fontWeight: '500' },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    totalLabel: { fontSize: 14, fontWeight: '500', color: '#111827' },
    total: { fontSize: 20, fontWeight: '600', color: '#111827' },

    overlay: { flex: 1, backgroundColor: 'rgba(18,17,16,0.5)', justifyContent: 'center', padding: 16 },
    notice: {
        backgroundColor: '#FDFBF7', borderRadius: 16, padding: 28, alignItems: 'center', gap: 12,
    },
    noticeTitle: { fontSize: 14, fontWeight: '600', color: '#111827' },
    noticeText: { fontSize: 12, color: '#4b5563', lineHeight: 19, textAlign: 'center' },
});