import { Platform, Pressable, Text, View, StyleSheet } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { fmtDate, toYMD, fromYMD } from '@/lib/types';

type Props = {
    label: string;
    value: string;
    minimumDate: Date;
    onChange: (ymd: string) => void;
};

export default function DateField({ label, value, minimumDate, onChange }: Props) {
    const date = fromYMD(value);

    if (Platform.OS === 'ios') {
        return (
            <View style={styles.field}>
                <Text style={styles.label}>{label}</Text>
                <DateTimePicker
                    value={date}
                    mode="date"
                    display="compact"
                    minimumDate={minimumDate}
                    onChange={(_, d) => d && onChange(toYMD(d))}
                />
            </View>
        );
    }

    function open() {
        DateTimePickerAndroid.open({
            value: date,
            mode: 'date',
            minimumDate,
            onChange: (e, d) => {
                if (e.type === 'set' && d) onChange(toYMD(d));
            },
        });
    }

    return (
        <Pressable style={styles.field} onPress={open}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{fmtDate(value)}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    field: {
        flex: 1,
        backgroundColor: '#EFECE6',
        borderRadius: 8,
        padding: 12,
        gap: 4,
    },
    label: { color: '#5a5a5a', fontSize: 12 },
    value: { color: '#1C2024', fontSize: 16, fontWeight: '600' },
});