import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import api from '@/api/axiosConfig';

type User = {
  id: number;
  name: string;
  email: string;
};

export default function HomeScreen() {
  const router = useRouter();
  const { name } = useLocalSearchParams<{ name?: string }>();
  const [users, setUsers] = useState<User[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get('/api/users');
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch {
      // Pinapakita na ng axios interceptor ang network error alert
    }
  }, []);

  // Kukunin ang users tuwing bubuksan ang screen, tapos every 5 seconds (LIVE)
  useFocusEffect(
    useCallback(() => {
      fetchUsers();
      const interval = setInterval(fetchUsers, 5000);
      return () => clearInterval(interval);
    }, [fetchUsers])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchUsers();
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to log out of your account?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: () => router.replace('/auth/login') },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>{name ?? 'User'} ✨</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.statLabel}>Total Registered Members</Text>
            <Text style={styles.statValue}>{users.length}</Text>
          </View>
          <View style={styles.liveBadge}>
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>System Directory</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.table}>
            <View style={[styles.row, styles.headerRow]}>
              <Text style={[styles.cell, styles.headerCell, styles.idCol]}>ID</Text>
              <Text style={[styles.cell, styles.headerCell, styles.nameCol]}>NAME</Text>
              <Text style={[styles.cell, styles.headerCell, styles.emailCol]}>EMAIL ADDRESS</Text>
            </View>

            {users.map((user) => (
              <View key={user.id} style={styles.row}>
                <Text style={[styles.cell, styles.idCol]}>{user.id}</Text>
                <Text style={[styles.cell, styles.nameCol, styles.nameText]}>{user.name}</Text>
                <Text style={[styles.cell, styles.emailCol]}>{user.email}</Text>
              </View>
            ))}

            {users.length === 0 && (
              <View style={styles.row}>
                <Text style={styles.emptyText}>No registered members yet.</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 16,
    color: '#6b7280',
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  logoutButton: {
    backgroundColor: '#fee2e2',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  logoutText: {
    color: '#dc2626',
    fontWeight: 'bold',
    fontSize: 15,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 22,
    marginBottom: 26,
  },
  statLabel: {
    color: '#f6f8fa',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  statValue: {
    color: '#fff',
    fontSize: 34,
    fontWeight: 'bold',
  },
  liveBadge: {
    borderWidth: 2,
    borderColor: '#22c55e',
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  liveText: {
    color: '#22c55e',
    fontWeight: 'bold',
    fontSize: 13,
    letterSpacing: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  table: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    minWidth: 340,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  headerRow: {
    backgroundColor: '#e0f2fe',
  },
  cell: {
    fontSize: 15,
    color: '#374151',
    paddingHorizontal: 6,
  },
  headerCell: {
    fontWeight: 'bold',
    color: '#1f2937',
    letterSpacing: 0.5,
  },
  idCol: {
    width: 50,
  },
  nameCol: {
    width: 130,
  },
  nameText: {
    fontWeight: '600',
    color: '#111827',
  },
  emailCol: {
    width: 220,
  },
  emptyText: {
    color: '#6b7280',
    fontStyle: 'italic',
    paddingHorizontal: 6,
  },
});
