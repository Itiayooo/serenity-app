
import { useEffect, useState } from 'react';
import {
    View, Text, TextInput, ScrollView, Pressable, ActivityIndicator,
    KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { usePaystack } from 'react-native-paystack-webview';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Room, naira, fmtDate, nightsBetween, toYMD } from '@/lib/types';

export default function Checkout() {
    const router = useRouter();
    const { user } = useAuth();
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

    const { popup } = usePaystack();
    const [submitting, setSubmitting] = useState(false);
    const [paidRef, setPaidRef] = useState<string | null>(null);
    const [noRoom, setNoRoom] = useState(false);

    // load the room again so the price comes from the server, not from the screen before
    useEffect(() => {
        api<Room>(`/rooms/${id}`)
            .then(setRoom)
            .catch((e) => setLoadError(e.message))
            .finally(() => setLoading(false));
    }, [id]);

    // prefill the form if the user is logged in
    useEffect(() => {
        if (!user) return;
        const [first, ...rest] = (user.name || '').trim().split(' ');
        setFirstName((v) => v || first || '');
        setLastName((v) => v || rest.join(' '));
        setEmail((v) => v || user.email || '');
        setPhone((v) => v || user.phone || '');
    }, [user]);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#8C6D46" />
            </View>
        );
    }

    if (loadError || !room || !checkIn || !checkOut || !guests) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>
                    {loadError || 'Missing booking details. Go back and pick your dates.'}
                </Text>
            </View>
        );
    }

    const nights = nightsBetween(checkIn, checkOut);
    const guestCount = Number(guests);
    const total = room.pricePerNight * nights;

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
            router.replace({ pathname: '/receipt', params: { data: JSON.stringify(res) } });
        } catch (e: any) {
            setPaidRef(reference);
            if (e.status === 409) {
                setNoRoom(true);
                setError(`No room of this type was left after payment. Contact the hotel with your payment reference: ${reference}`);
            } else {
                setError(`Payment went through but the booking was not saved (${e.message}). Tap Retry. Payment reference: ${reference}`);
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
            onError: (err: any) => setError('Payment error: ' + (err?.message ?? 'please try again')),
        });
    }

    function onContinue() {
        setError('');
        if (checkIn! < toYMD(new Date())) return setError('Check-in cannot be in the past');
        if (nights < 1) return setError('Check-out must be after check-in');
        if (guestCount > room!.capacity) return setError(`This room takes up to ${room!.capacity} guests`);
        if (!firstName.trim() || !lastName.trim()) return setError('Enter your first and last name');
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email');
        if (phone.replace(/\D/g, '').length < 7) return setError('Enter a valid phone number');

        startPayment();
    }

    return (
        <>
            <Stack.Screen options={{ title: 'Checkout' }} />
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
                    <View style={styles.summary}>
                        <Text style={styles.name}>{room.name}</Text>
                        <Text style={styles.meta}>
                            {fmtDate(checkIn)} to {fmtDate(checkOut)}
                        </Text>
                        <Text style={styles.meta}>
                            {nights} night{nights === 1 ? '' : 's'} · {guestCount} guest{guestCount === 1 ? '' : 's'}
                        </Text>
                        <Text style={styles.meta}>
                            {naira(room.pricePerNight)} x {nights} night{nights === 1 ? '' : 's'}
                        </Text>
                        <Text style={styles.total}>{naira(total)}</Text>
                    </View>

                    <Text style={styles.sectionTitle}>Guest details</Text>

                    {!user && (
                        <Pressable onPress={() => router.push('/login')}>
                            <Text style={styles.hint}>
                                Log in to prefill this form and see the booking under My bookings.
                            </Text>
                        </Pressable>
                    )}

                    <TextInput
                        style={styles.input}
                        placeholder="First name"
                        placeholderTextColor="#8a8a8a"
                        value={firstName}
                        onChangeText={setFirstName}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Last name"
                        placeholderTextColor="#8a8a8a"
                        value={lastName}
                        onChangeText={setLastName}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Email"
                        placeholderTextColor="#8a8a8a"
                        autoCapitalize="none"
                        keyboardType="email-address"
                        value={email}
                        onChangeText={setEmail}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Phone"
                        placeholderTextColor="#8a8a8a"
                        keyboardType="phone-pad"
                        value={phone}
                        onChangeText={setPhone}
                    />

                    {error ? <Text style={styles.error}>{error}</Text> : null}

                    <Pressable
                        style={[styles.button, (submitting || noRoom) && styles.buttonOff]}
                        disabled={submitting || noRoom}
                        onPress={paidRef ? () => createBooking(paidRef) : onContinue}
                    >
                        {submitting ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>
                                {paidRef ? 'Retry booking' : `Pay ${naira(total)}`}
                            </Text>
                        )}
                    </Pressable>
                </ScrollView>
            </KeyboardAvoidingView>
        </>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    body: { padding: 16, gap: 12 },
    summary: { backgroundColor: '#EFECE6', borderRadius: 12, padding: 14, gap: 4 },
    name: { fontSize: 18, fontWeight: '600', color: '#1C2024' },
    meta: { color: '#5a5a5a' },
    total: { fontSize: 22, fontWeight: '700', color: '#8C6D46', marginTop: 8 },
    sectionTitle: { fontSize: 17, fontWeight: '600', color: '#1C2024', marginTop: 8 },
    hint: { color: '#8C6D46' },
    input: {
        backgroundColor: '#EFECE6',
        borderRadius: 8,
        padding: 14,
        fontSize: 16,
        color: '#1C2024',
    },
    error: { color: '#b3261e' },
    button: { backgroundColor: '#8C6D46', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 4 },
    buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
    buttonOff: { opacity: 0.5 },
});
