
import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, Image, FlatList, Pressable, ActivityIndicator,
  RefreshControl, StyleSheet,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { Room, naira } from '@/lib/types';
import { useAuth } from '@/lib/auth';

export default function Rooms() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await api<Room[]>('/rooms');
      setRooms(data);
    } catch (e: any) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#8C6D46" />
        <Text style={styles.hint}>Loading rooms...</Text>
      </View>
    );
  }

  if (error && rooms.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Pressable style={styles.button} onPress={onRefresh}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Grand Azure',
          headerLeft: () =>
            user ? (
              <Pressable onPress={logout}>
                <Text style={styles.headerLink}>Log out</Text>
              </Pressable>
            ) : null,
          headerRight: () =>
            authLoading ? null : user ? (
              <Pressable onPress={() => router.push('/bookings')}>
                <Text style={styles.headerLink}>My bookings</Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => router.push('/login')}>
                <Text style={styles.headerLink}>Log in</Text>
              </Pressable>
            ),
        }}
      />
      <FlatList
        data={rooms}
        keyExtractor={(r) => r._id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Pressable style={styles.searchBtn} onPress={() => router.push('/search')}>
            <Text style={styles.buttonText}>Search by dates</Text>
          </Pressable>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8C6D46" />
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() =>
              router.push({ pathname: '/room/[id]', params: { id: item._id } })
            }
          >
            {item.images?.[0] ? (
              <Image source={{ uri: item.images[0] }} style={styles.image} />
            ) : (
              <View style={[styles.image, styles.noImage]} />
            )}
            <View style={styles.cardBody}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>
                {item.bedType} · {item.roomSize} · Up to {item.capacity} guests
              </Text>
              <Text style={styles.price}>
                {naira(item.pricePerNight)} <Text style={styles.perNight}>/ night</Text>
              </Text>
            </View>
          </Pressable>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: 24 },
  hint: { color: '#6b6b6b' },
  error: { color: '#b3261e', textAlign: 'center' },
  button: { backgroundColor: '#8C6D46', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  buttonText: { color: '#fff', fontWeight: '600' },
  headerLink: { color: '#8C6D46', fontWeight: '600', fontSize: 16 },
  searchBtn: { backgroundColor: '#8C6D46', padding: 14, borderRadius: 8, alignItems: 'center' },
  list: { padding: 16, gap: 16 },
  card: { backgroundColor: '#EFECE6', borderRadius: 12, overflow: 'hidden' },
  image: { width: '100%', height: 200 },
  noImage: { backgroundColor: '#d9d4ca' },
  cardBody: { padding: 14, gap: 4 },
  name: { fontSize: 18, fontWeight: '600', color: '#1C2024' },
  meta: { color: '#5a5a5a' },
  price: { fontSize: 18, fontWeight: '700', color: '#8C6D46', marginTop: 6 },
  perNight: { fontSize: 14, fontWeight: '400', color: '#5a5a5a' },
});
