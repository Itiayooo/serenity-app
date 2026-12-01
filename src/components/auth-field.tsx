import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, TextInputProps } from 'react-native';

type Props = TextInputProps & {
    label: string;
    filled?: boolean;
    helper?: string;
    password?: boolean;
};

export default function AuthField({ label, filled, helper, password, ...rest }: Props) {
    const [show, setShow] = useState(false);
    return (
        <View style={styles.wrap}>
            <Text style={styles.label}>{label}</Text>
            <View>
                <TextInput
                    {...rest}
                    secureTextEntry={password && !show}
                    placeholderTextColor="#A3A3A3"
                    style={[styles.input, filled ? styles.filled : styles.outlined, password && { paddingRight: 70 }]}
                />
                {password ? (
                    <Pressable style={styles.eye} onPress={() => setShow(!show)} hitSlop={10}>
                        <Text style={styles.eyeText}>{show ? 'Hide' : 'Show'}</Text>
                    </Pressable>
                ) : null}
            </View>
            {helper ? <Text style={styles.helper}>{helper}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 6 },
    label: { fontSize: 12, color: '#737373', fontWeight: '500' },
    input: { borderRadius: 999, paddingHorizontal: 20, paddingVertical: 14, fontSize: 14, color: '#000' },
    outlined: { borderWidth: 1, borderColor: '#D9D9D9' },
    filled: { backgroundColor: '#EAEAEA' },
    eye: { position: 'absolute', right: 18, top: 0, bottom: 0, justifyContent: 'center' },
    eyeText: { color: '#737373', fontSize: 12 },
    helper: { fontSize: 10, color: '#A3A3A3', paddingHorizontal: 8 },
});