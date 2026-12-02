import { useState } from 'react';
import {
    View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, Linking, StyleSheet,
} from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Navbar from '@/components/Navbar';
import PageHero from '@/components/PageHero';
import Footer from '@/components/landing/Footer';
import { api } from '@/lib/api';

const empty = { firstName: '', lastName: '', email: '', phone: '', message: '' };

export default function Contact() {
    const [form, setForm] = useState(empty);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const set = (k: keyof typeof empty) => (v: string) => setForm({ ...form, [k]: v });

    async function onSubmit() {
        setError('');
        setSuccess(false);
        if (Object.values(form).some((v) => !v.trim())) return setError('Please fill in every field.');
        if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Enter a valid email address.');
        setLoading(true);
        try {
            await api('/contact', {
                method: 'POST',
                body: JSON.stringify({
                    firstName: form.firstName.trim(),
                    lastName: form.lastName.trim(),
                    email: form.email.trim(),
                    phone: form.phone.trim(),
                    message: form.message.trim(),
                }),
            });
            setSuccess(true);
            setForm(empty);
        } catch (e: any) {
            setError(e.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="light" />
            <ScrollView keyboardShouldPersistTaps="handled">
                <PageHero source={require('../../assets/images/contact-image.png')} />

                <View style={styles.section}>
                    <Text style={styles.title}>We’re here to help you every step of the way.</Text>
                    <Text style={styles.desc}>
                        Have a question about your stay, a reservation, or our services? Our team is available
                        24/7 to assist you.
                    </Text>

                    <View style={styles.details}>
                        <View style={styles.detail}>
                            <Text style={styles.detailTitle}>Address</Text>
                            <Text style={styles.detailText}>12 Grand Azure Avenue, Jericho, Ibadan, Oyo State</Text>
                        </View>
                        <View style={styles.detail}>
                            <Text style={styles.detailTitle}>Phone</Text>
                            <Pressable onPress={() => Linking.openURL('tel:+2348034334111')}>
                                <Text style={styles.detailText}>+234 8034 334 111</Text>
                            </Pressable>
                        </View>
                        <View style={styles.detail}>
                            <Text style={styles.detailTitle}>Email</Text>
                            <Pressable onPress={() => Linking.openURL('mailto:info@grandazurehotel.com')}>
                                <Text style={styles.detailText}>info@grandazurehotel.com</Text>
                            </Pressable>
                        </View>
                        <View style={styles.detail}>
                            <Text style={styles.detailTitle}>Socials</Text>
                            <Text style={styles.detailText}>X · Instagram · LinkedIn · Facebook</Text>
                        </View>
                    </View>

                    <View style={styles.formCard}>
                        <View style={{ gap: 6 }}>
                            <Text style={styles.label}>First name</Text>
                            <TextInput style={styles.input} value={form.firstName} onChangeText={set('firstName')} />
                        </View>
                        <View style={{ gap: 6 }}>
                            <Text style={styles.label}>Last name</Text>
                            <TextInput style={styles.input} value={form.lastName} onChangeText={set('lastName')} />
                        </View>
                        <View style={{ gap: 6 }}>
                            <Text style={styles.label}>Email Address</Text>
                            <TextInput
                                style={styles.input}
                                autoCapitalize="none"
                                keyboardType="email-address"
                                value={form.email}
                                onChangeText={set('email')}
                            />
                        </View>
                        <View style={{ gap: 6 }}>
                            <Text style={styles.label}>Contact Number</Text>
                            <TextInput
                                style={styles.input}
                                keyboardType="phone-pad"
                                value={form.phone}
                                onChangeText={set('phone')}
                            />
                        </View>
                        <View style={{ gap: 6 }}>
                            <Text style={styles.label}>Your Enquiry</Text>
                            <TextInput
                                style={[styles.input, styles.textarea]}
                                multiline
                                textAlignVertical="top"
                                value={form.message}
                                onChangeText={set('message')}
                            />
                        </View>

                        {success ? (
                            <Text style={styles.ok}>
                                Thanks, we’ve received your enquiry and will respond soon.
                            </Text>
                        ) : null}
                        {error ? <Text style={styles.err}>{error}</Text> : null}

                        <Pressable style={[styles.submit, loading && { opacity: 0.5 }]} onPress={onSubmit} disabled={loading}>
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.submitText}>Submit</Text>
                            )}
                        </Pressable>
                    </View>
                </View>

                <Footer />
            </ScrollView>
            <Navbar />
        </View>
    );
}

const styles = StyleSheet.create({
    section: { backgroundColor: '#fff', paddingHorizontal: 24, paddingVertical: 48 },
    title: { fontSize: 26, fontWeight: '500', color: '#1E1E1E', lineHeight: 33 },
    desc: { fontSize: 14, color: '#808080', lineHeight: 22, marginTop: 14 },
    details: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 24, columnGap: 16, marginTop: 28, marginBottom: 36 },
    detail: { width: '47%', gap: 6 },
    detailTitle: { fontSize: 16, fontWeight: '500', color: '#282828' },
    detailText: { fontSize: 14, color: '#808080', lineHeight: 20 },

    formCard: { backgroundColor: '#F3F0EC', borderRadius: 16, padding: 20, gap: 18 },
    label: { fontSize: 14, color: '#808080' },
    input: { backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 12, fontSize: 14, color: '#1E1E1E' },
    textarea: { minHeight: 140, paddingTop: 14 },
    ok: { fontSize: 14, color: '#15803d' },
    err: { fontSize: 14, color: '#dc2626' },
    submit: { backgroundColor: '#896D43', borderRadius: 12, paddingHorizontal: 32, paddingVertical: 12, alignSelf: 'flex-start' },
    submitText: { color: '#fff', fontSize: 14 },
});