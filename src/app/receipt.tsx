
import { useState } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useAuth } from '@/lib/auth';
import { naira, fmtDate, nightsBetween } from '@/lib/types';

export default function Receipt() {
    const router = useRouter();
    const { user } = useAuth();
    const [saving, setSaving] = useState(false);
    const { data } = useLocalSearchParams<{ data?: string }>();

    let res: any = null;
    try {
        res = data ? JSON.parse(data) : null;
    } catch { }
    const b = res?.booking ?? res;

    if (!b) {
        return (
            <View style={styles.center}>
                <Text>No receipt to show.</Text>
                <Pressable style={styles.button} onPress={() => router.replace('/')}>
                    <Text style={styles.buttonText}>Back to rooms</Text>
                </Pressable>
            </View>
        );
    }

    const roomName = typeof b.roomType === 'object' ? b.roomType?.name : 'Room';
    const nights = nightsBetween(b.checkIn, b.checkOut);
    const reassigned = res?.roomReassigned ?? b.roomReassigned;
    const guest = b.guestDetails;

    const rows: [string, string][] = [
        ['Booking ID', b.paymentReference],
        ['Room type', roomName],
        ['Room number', String(b.physicalRoom?.roomNumber ?? 'To be assigned')],
        ['Check-in', fmtDate(b.checkIn)],
        ['Check-out', fmtDate(b.checkOut)],
        ['Nights', String(nights)],
        ['Guests', String(b.guests)],
        ['Status', b.status],
    ];

    if (guest) {
        rows.push(['Guest', `${guest.firstName} ${guest.lastName}`]);
        rows.push(['Email', guest.email]);
    }

    const esc = (s: any) =>
        String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

    async function onDownload() {
        setSaving(true);
        try {
            const all: [string, string][] = [...rows, ['Total paid', naira(b.totalPrice)]];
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
                <p style="margin-top:24px;color:#5a5a5a;font-size:12px;">
                  Verify this booking: https://grandazure.vercel.app/verify/${encodeURIComponent(b.paymentReference)}
                </p>
              </body></html>`;

            const { uri } = await Print.printToFileAsync({ html });

            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(uri, {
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

    return (
        <>
            <Stack.Screen options={{ title: 'Booking confirmed', headerBackVisible: false }} />
            <ScrollView contentContainerStyle={styles.body}>
                <Text style={styles.title}>Thank you, you're booked</Text>
                <Text style={styles.sub}>Keep your booking ID. You will need it at check-in.</Text>

                {reassigned ? (
                    <Text style={styles.note}>
                        The room you picked was taken, so you were given another room of the same type.
                    </Text>
                ) : null}

                <View style={styles.card}>
                    {rows.map(([label, value]) => (
                        <View key={label} style={styles.row}>
                            <Text style={styles.label}>{label}</Text>
                            <Text style={styles.value}>{value}</Text>
                        </View>
                    ))}
                    <View style={[styles.row, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Total paid</Text>
                        <Text style={styles.totalValue}>{naira(b.totalPrice)}</Text>
                    </View>
                </View>

                <Pressable style={styles.outline} onPress={onDownload} disabled={saving}>
                    {saving ? (
                        <ActivityIndicator color="#8C6D46" />
                    ) : (
                        <Text style={styles.outlineText}>Download receipt (PDF)</Text>
                    )}
                </Pressable>

                <Pressable style={styles.button} onPress={() => router.replace('/')}>
                    <Text style={styles.buttonText}>Back to rooms</Text>
                </Pressable>

                {user && (
                    <Pressable style={styles.outline} onPress={() => router.replace({ pathname: '/settings', params: { tab: 'orders' } })}>
                        <Text style={styles.outlineText}>View my bookings</Text>
                    </Pressable>
                )}
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
    body: { padding: 16, gap: 12 },
    title: { fontSize: 24, fontWeight: '700', color: '#1C2024' },
    sub: { color: '#5a5a5a' },
    note: { color: '#b26a00' },
    card: { backgroundColor: '#EFECE6', borderRadius: 12, padding: 14, gap: 10 },
    row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
    label: { color: '#5a5a5a' },
    value: { color: '#1C2024', fontWeight: '600', flexShrink: 1, textAlign: 'right' },
    totalRow: { borderTopWidth: 1, borderTopColor: '#d9d4ca', paddingTop: 10 },
    totalLabel: { fontSize: 17, fontWeight: '600', color: '#1C2024' },
    totalValue: { fontSize: 17, fontWeight: '700', color: '#8C6D46' },
    button: { backgroundColor: '#8C6D46', padding: 14, borderRadius: 8, alignItems: 'center' },
    buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
    outline: { borderWidth: 1, borderColor: '#8C6D46', padding: 14, borderRadius: 8, alignItems: 'center' },
    outlineText: { color: '#8C6D46', fontWeight: '600', fontSize: 16 },
});
