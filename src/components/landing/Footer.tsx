import { useState } from 'react';
import {
    View, Text, Image, TextInput, Pressable, ActivityIndicator, Linking, StyleSheet,
} from 'react-native';
import { api } from '@/lib/api';

export default function Footer() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    async function subscribe() {
        if (!email.trim()) return;
        setLoading(true);
        setSuccess(false);
        setError('');
        try {
            await api('/subscribers', { method: 'POST', body: JSON.stringify({ email: email.trim() }) });
            setSuccess(true);
            setEmail('');
        } catch (e: any) {
            setError(e.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <View>
            <View style={styles.footer}>
                <Image
                    source={require('../../../assets/images/logo-ii.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
                <Text style={styles.about}>
                    Escape the ordinary and indulge in a refined stay where world-class amenities,
                    exceptional service, and breathtaking surroundings come together to create
                    unforgettable memories whether you're here for business, romance, or relaxation.
                </Text>

                <Text style={styles.heading}>Contact</Text>
                <Text style={styles.text}>Email:</Text>
                <Pressable onPress={() => Linking.openURL('mailto:info@grandazurehotel.com')}>
                    <Text style={[styles.text, styles.underline]}>info@grandazurehotel.com</Text>
                </Pressable>
                <Pressable onPress={() => Linking.openURL('tel:+2348034334111')}>
                    <Text style={[styles.text, { marginTop: 10 }]}>+234 8034 334 111</Text>
                </Pressable>
                <Text style={[styles.text, { marginTop: 10 }]}>
                    Address: 12 Grand Azure Avenue, Jericho, Ibadan, Oyo State
                </Text>

                <Text style={[styles.heading, { marginTop: 28 }]}>Newsletter</Text>
                <Text style={styles.text}>Subscribe to our email newsletter to receive updates and news.</Text>
                <View style={styles.inputRow}>
                    <TextInput
                        style={styles.input}
                        placeholder="Email address"
                        placeholderTextColor="#B5A58D"
                        autoCapitalize="none"
                        keyboardType="email-address"
                        value={email}
                        onChangeText={setEmail}
                    />
                    <Pressable style={styles.send} onPress={subscribe} disabled={loading}>
                        {loading ? (
                            <ActivityIndicator color="#fff" size="small" />
                        ) : (
                            <Text style={styles.sendText}>Send</Text>
                        )}
                    </Pressable>
                </View>
                {success && <Text style={styles.ok}>Subscribed! Check your inbox.</Text>}
                {error ? <Text style={styles.err}>{error}</Text> : null}
            </View>

            <View style={styles.copyright}>
                <Text style={styles.copyrightText}>Copyright © 2025, Grandazure, All Rights Reserved</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    footer: { backgroundColor: '#59482B', padding: 24, paddingTop: 40, paddingBottom: 40 },
    logo: { height: 48, width: 160, marginBottom: 16 },
    about: { color: '#E0D8CC', fontSize: 13, lineHeight: 21, marginBottom: 32 },
    heading: { color: '#fff', fontSize: 16, fontWeight: '500', marginBottom: 12 },
    text: { color: '#E0D8CC', fontSize: 13, lineHeight: 20 },
    underline: { textDecorationLine: 'underline' },
    inputRow: {
        flexDirection: 'row',
        marginTop: 14,
        borderWidth: 1,
        borderColor: '#8C7A5C',
        backgroundColor: '#4D3E24',
        borderRadius: 4,
        overflow: 'hidden',
    },
    input: { flex: 1, paddingHorizontal: 12, paddingVertical: 10, color: '#fff', fontSize: 13 },
    send: {
        backgroundColor: '#6E5B3A',
        borderLeftWidth: 1,
        borderLeftColor: '#8C7A5C',
        paddingHorizontal: 16,
        justifyContent: 'center',
    },
    sendText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    ok: { color: '#86efac', fontSize: 12, marginTop: 8 },
    err: { color: '#fca5a5', fontSize: 12, marginTop: 8 },
    copyright: { backgroundColor: '#FFC000', paddingVertical: 12, paddingHorizontal: 16 },
    copyrightText: { color: '#1E1E1E', fontSize: 12, fontWeight: '500', textAlign: 'center' },
});