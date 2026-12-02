import { useEffect, useRef, useState } from 'react';
import {
    View, Text, ScrollView, Pressable, ActivityIndicator, Alert, StyleSheet,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { naira, fmtDate } from '@/lib/types';
import * as FileSystem from 'expo-file-system/legacy';

const esc = (v: any) =>
    String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export default function Receipt() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const { data } = useLocalSearchParams<{ data?: string }>();
    const [saving, setSaving] = useState(false);
    const [emailSent, setEmailSent] = useState(false);
    const sentRef = useRef(false);

    let res: any = null;
    try {
        res = data ? JSON.parse(data) : null;
    } catch { }
    const b = res?.booking ?? res;

    const reference: string | undefined = b?.paymentReference;
    const guest = b?.guestDetails;
    const roomName: string =
        res?._roomName ?? (typeof b?.roomType === 'object' ? b.roomType?.name : undefined) ?? 'Room';
    const roomNumber = b?.physicalRoom?.roomNumber;
    const email: string | undefined = guest?.email || user?.email;
    const reassigned = res?.roomReassigned ?? b?.roomReassigned;

    // send the receipt email once, like the web page does
    useEffect(() => {
        if (!reference || !email || sentRef.current) return;
        sentRef.current = true;
        api('/bookings/send-receipt-email', {
            method: 'POST',
            body: JSON.stringify({
                reference,
                guestDetails: guest ?? {
                    firstName: user?.name?.split(' ')[0] ?? '',
                    lastName: user?.name?.split(' ').slice(1).join(' ') ?? '',
                    email: user?.email,
                },
                room: { name: roomName },
                roomNumber,
                checkIn: b.checkIn,
                checkOut: b.checkOut,
                totalPrice: b.totalPrice,
            }),
        })
            .then(() => setEmailSent(true))
            .catch(() => { });
    }, [reference]);

    if (!b || !reference) {
        return (
            <View style={s.center}>
                <Stack.Screen options={{ headerShown: false }} />
                <Text style={{ color: '#6b7280' }}>No active booking receipt found.</Text>
                <Pressable style={s.primary} onPress={() => router.replace('/search')}>
                    <Text style={s.primaryText}>Back to Rooms</Text>
                </Pressable>
            </View>
        );
    }

    const rows: [string, string][] = [];
    if (guest) {
        rows.push(['Guest Name:', `${guest.firstName ?? ''} ${guest.lastName ?? ''}`.trim()]);
        rows.push(['Email:', guest.email ?? '']);
    }
    rows.push(['Room Reserved:', roomName]);
    if (roomNumber) rows.push(['Room Number:', String(roomNumber)]);
    rows.push(['Check-In:', fmtDate(b.checkIn)]);
    rows.push(['Check-Out:', fmtDate(b.checkOut)]);
    const totalText = naira(b.totalPrice);

    const verificationUrl = `https://grandazure.vercel.app/verify/${encodeURIComponent(reference)}`;

    async function onDownload() {
        setSaving(true);
        try {
            const all: [string, string][] = [['Reference:', reference!], ...rows, ['Total Amount Paid:', totalText]];
            const html = `
        <html><body style="font-family: Helvetica, Arial, sans-serif; padding: 32px; color: #1C2024;">
          <h1 style="margin:0;">Grand Azure Hotel</h1>
          <p style="color:#5a5a5a;margin:4px 0 24px;">Official Booking Receipt</p>
          <table style="width:100%;border-collapse:collapse;">
            ${all
                    .map(
                        ([l, v]) =>
                            `<tr><td style="padding:10px 0;border-bottom:1px solid #ddd;color:#5a5a5a;">${esc(l)}</td><td style="padding:10px 0;border-bottom:1px solid #ddd;text-align:right;font-weight:600;">${esc(v)}</td></tr>`
                    )
                    .join('')}
          </table>
          <p style="margin-top:24px;color:#5a5a5a;font-size:12px;">Verify this booking: ${esc(verificationUrl)}</p>
        </body></html>`;
            const { uri } = await Print.printToFileAsync({ html });
            const safeRef = String(reference).replace(/[^a-zA-Z0-9_-]/g, '');
            const dest = `${FileSystem.cacheDirectory}receipt-${safeRef}.pdf`;
            await FileSystem.copyAsync({ from: uri, to: dest });
            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(dest, {
                    mimeType: 'application/pdf',
                    dialogTitle: 'Save or share receipt',
                    UTI: 'com.adobe.pdf',
                });
            } else {
                Alert.alert('PDF created', 'Sharing is not available on this device.');
            }
        } catch (e: any) {
            Alert.alert('Could not create PDF', e.message);
        } finally {
            setSaving(false);
        }
    }

    function onNext() {
        if (user) router.replace({ pathname: '/settings', params: { tab: 'dashboard' } });
        else router.replace('/');
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#FAF9F6' }}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="dark" />
            <ScrollView
                contentContainerStyle={{
                    flexGrow: 1,
                    justifyContent: 'center',
                    padding: 16,
                    paddingTop: insets.top + 24,
                    paddingBottom: insets.bottom + 24,
                }}
            >
                <View style={s.card}>
                    <View style={s.check}>
                        <Text style={s.checkMark}>✓</Text>
                    </View>

                    <View style={{ alignItems: 'center', gap: 4 }}>
                        <Text style={s.hotel}>Grand Azure Hotel</Text>
                        <Text style={s.sub}>Official Booking Receipt</Text>
                        <Text style={s.ref}>Reference: #{reference}</Text>
                    </View>

                    {emailSent && email ? (
                        <View style={s.banner}>
                            <Text style={s.bannerText}>
                                A copy of your receipt has been sent to{' '}
                                <Text style={{ fontWeight: '600', textDecorationLine: 'underline' }}>{email}</Text>.
                            </Text>
                        </View>
                    ) : null}

                    {reassigned ? (
                        <Text style={s.note}>
                            The room you picked was just taken, so we gave you another room of the same type.
                        </Text>
                    ) : null}

                    <View style={s.details}>
                        {rows.map(([l, v]) => (
                            <View key={l} style={s.row}>
                                <Text style={s.rowLabel}>{l}</Text>
                                <Text style={s.rowValue}>{v}</Text>
                            </View>
                        ))}
                        <View style={[s.row, { borderBottomWidth: 0, paddingBottom: 0, paddingTop: 4 }]}>
                            <Text style={s.rowLabel}>Total Amount Paid:</Text>
                            <Text style={[s.rowValue, { fontWeight: '700' }]}>{totalText}</Text>
                        </View>
                    </View>

                    <View style={{ alignItems: 'center', gap: 8 }}>
                        <View style={s.qr}>
                            <QRCode value={verificationUrl} size={112} />
                        </View>
                        <Text style={s.qrText}>Scan to verify booking</Text>
                    </View>

                    <View style={{ gap: 12 }}>
                        <Pressable style={s.secondary} onPress={onDownload} disabled={saving}>
                            {saving ? (
                                <ActivityIndicator color="#1f2937" />
                            ) : (
                                <Text style={s.secondaryText}>Download / Print Receipt</Text>
                            )}
                        </Pressable>
                        <Pressable style={s.primary} onPress={onNext}>
                            <Text style={s.primaryText}>{user ? 'View Dashboard' : 'Return to Home'}</Text>
                        </Pressable>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const s = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, padding: 24 },
    card: {
        backgroundColor: '#fff', borderRadius: 16, padding: 24, gap: 24,
        borderWidth: 1, borderColor: '#f3f4f6', width: '100%', maxWidth: 560, alignSelf: 'center',
    },
    check: {
        width: 64, height: 64, borderRadius: 32, backgroundColor: '#ecfdf5',
        alignItems: 'center', justifyContent: 'center', alignSelf: 'center',
    },
    checkMark: { fontSize: 30, color: '#059669', fontWeight: '600' },
    hotel: { fontSize: 24, fontWeight: '500', color: '#111827' },
    sub: { fontSize: 14, fontWeight: '500', color: '#4b5563' },
    ref: { fontSize: 12, color: '#9ca3af', fontWeight: '300', textAlign: 'center' },
    banner: {
        backgroundColor: 'rgba(255,251,235,0.8)', borderWidth: 1, borderColor: 'rgba(253,230,138,0.6)',
        borderRadius: 12, padding: 12,
    },
    bannerText: { fontSize: 12, color: '#8C6D46', fontWeight: '500', textAlign: 'center', lineHeight: 18 },
    note: { fontSize: 12, color: '#b26a00', textAlign: 'center' },
    details: { backgroundColor: '#EFECE6', borderRadius: 12, padding: 20, gap: 12 },
    row: {
        flexDirection: 'row', justifyContent: 'space-between', gap: 12,
        borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.12)', paddingBottom: 10,
    },
    rowLabel: { fontSize: 13, color: '#374151', fontWeight: '300' },
    rowValue: { fontSize: 13, color: '#111827', fontWeight: '500', flexShrink: 1, textAlign: 'right' },
    qr: { padding: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12 },
    qrText: { fontSize: 10, color: '#9ca3af', fontWeight: '300' },
    secondary: { backgroundColor: '#f3f4f6', borderRadius: 8, paddingVertical: 12, alignItems: 'center' },
    secondaryText: { fontSize: 13, fontWeight: '500', color: '#1f2937' },
    primary: { backgroundColor: '#8C6D46', borderRadius: 8, paddingVertical: 12, paddingHorizontal: 24, alignItems: 'center' },
    primaryText: { fontSize: 13, fontWeight: '500', color: '#fff' },
});