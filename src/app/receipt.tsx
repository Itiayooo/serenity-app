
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
    const qrRef = useRef<any>(null);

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
            // turn the QR code into an image the PDF can hold
            const qr: string = await new Promise((resolve) => {
                if (!qrRef.current?.toDataURL) return resolve('');
                qrRef.current.toDataURL((d: string) => resolve(d));
            });

            const rowsHtml = rows
                .map(
                    ([l, v]) =>
                        `<div class="row"><span class="l">${esc(l)}</span><span class="v">${esc(v)}</span></div>`
                )
                .join('');

            const html = `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <style>
            * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            body { font-family: Helvetica, Arial, sans-serif; background: #FAF9F6; margin: 0; padding: 32px; color: #111827; }
            .card { background: #fff; border: 1px solid #f3f4f6; border-radius: 16px; padding: 32px; max-width: 560px; margin: 0 auto; text-align: center; }
            .check { width: 64px; height: 64px; border-radius: 32px; background: #ecfdf5; color: #059669; font-size: 30px; line-height: 64px; margin: 0 auto 20px; }
            h1 { font-size: 24px; font-weight: 500; margin: 0; }
            .sub { font-size: 14px; font-weight: 500; color: #4b5563; margin: 6px 0 0; }
            .ref { font-size: 12px; color: #9ca3af; margin: 4px 0 0; }
            .details { background: #EFECE6; border-radius: 12px; padding: 20px; margin: 24px 0; text-align: left; }
            .row { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; padding: 0 0 10px; margin: 0 0 10px; border-bottom: 1px solid rgba(0,0,0,0.12); }
            .row .l { color: #374151; }
            .row .v { font-weight: 500; text-align: right; }
            .total { display: flex; justify-content: space-between; font-size: 13px; }
            .total .v { font-weight: 700; }
            .qr { display: inline-block; padding: 12px; border: 1px solid #e5e7eb; border-radius: 12px; background: #fff; }
            .qr img { width: 112px; height: 112px; display: block; }
            .scan { font-size: 10px; color: #9ca3af; margin-top: 8px; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="check">&#10003;</div>
            <h1>Grand Azure Hotel</h1>
            <p class="sub">Official Booking Receipt</p>
            <p class="ref">Reference: #${esc(reference)}</p>

            <div class="details">
              ${rowsHtml}
              <div class="total">
                <span>Total Amount Paid:</span>
                <span class="v">${esc(totalText)}</span>
              </div>
            </div>

            ${qr ? `<div class="qr"><img src="data:image/png;base64,${qr}" /></div>` : ''}
            <p class="scan">Scan to verify booking</p>
          </div>
        </body>
      </html>`;

            await Print.printAsync({ html });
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
                            <QRCode value={verificationUrl} size={112} getRef={(c) => (qrRef.current = c)} />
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
