import EditProfileModal from '../components/EditProfileModal';
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';
import CustomButton from '../components/CustomButton';
import Loader from '../components/Loader';

export default function ProfileScreen({ navigation }) {
  const { user, logout, updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    setError('');

    try {
      const response = await api.get('/profile');
      setProfile(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const refresh = () => {
    setRefreshing(true);
    loadProfile();
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of ShopEase?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();

              Toast.show({
                type: 'success',
                text1: 'Signed out successfully',
                text2: 'See you again soon!',
              });
            } catch (err) {
              Toast.show({
                type: 'error',
                text1: 'Unable to sign out',
                text2: getErrorMessage(err),
              });
            }
          },
        },
      ]
    );
  };

  const name = profile?.name || user?.name || 'Shopper';

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
      })
    : 'Not available';

  const renderInfo = (icon, label, value) => (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={22} color="#92744E" />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>
          {value || 'Not available'}
        </Text>
      </View>
    </View>
  );

  const renderMenu = (icon, title, description, onPress) => (
    <TouchableOpacity
      style={styles.menuRow}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuIcon}>
        <Ionicons name={icon} size={24} color="#1C1917" />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuDescription}>
          {description}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color="#A8A29E"
      />
    </TouchableOpacity>
  );

  if (loading && !profile) {
    return <Loader message="Loading your profile..." />;
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            colors={['#C5A880']}
          />
        }
      >
        <Text style={styles.eyebrow}>
          YOUR PERSONAL SPACE
        </Text>

        <Text style={styles.heading}>
          My Profile<Text style={styles.gold}>.</Text>
        </Text>

        <Text style={styles.subtitle}>
          Manage your account and shopping journey.
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {initials}
            </Text>
          </View>

          <Text style={styles.profileName}>{name}</Text>

          <Text style={styles.profileEmail}>
            {profile?.email || user?.email}
          </Text>

          <View style={styles.memberBadge}>
            <Ionicons
              name="person-circle-outline"
              size={17}
              color="#C5A880"
            />

            <Text style={styles.memberText}>
              SHOPEASE MEMBER
            </Text>
          </View>
        </View>

        <View style={{ marginTop: 15 }}>
          <CustomButton
            title="Edit Profile"
            icon="create-outline"
            outline
            disabled={!profile}
            onPress={() => setEditing(true)}
          />
        </View>

        {error ? (
          <View style={styles.card}>
            <Text style={styles.errorText}>{error}</Text>

            <CustomButton
              title="Try Again"
              outline
              onPress={refresh}
            />
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>
          Personal Information
        </Text>

        <View style={styles.card}>
          {renderInfo(
            'person-outline',
            'Full Name',
            name
          )}

          <View style={styles.divider} />

          {renderInfo(
            'mail-outline',
            'Email Address',
            profile?.email || user?.email
          )}

          <View style={styles.divider} />

          {renderInfo(
            'call-outline',
            'Mobile Number',
            profile?.phone
          )}

          <View style={styles.divider} />

          {renderInfo(
            'calendar-outline',
            'Member Since',
            memberSince
          )}
        </View>

        <Text style={styles.sectionTitle}>
          Saved Delivery Address
        </Text>

        <View style={styles.card}>
          {profile?.address ? (
            <>
              {renderInfo(
                'home-outline',
                'Home Address',
                profile.address
              )}

              <View style={styles.divider} />

              {renderInfo(
                'location-outline',
                'City / State / PIN Code',
                `${profile.city}, ${profile.state} - ${profile.pincode}`
              )}

              <View style={styles.divider} />

              {renderInfo(
                'call-outline',
                'Contact Number',
                profile.phone
              )}
            </>
          ) : (
            <Text style={{
              color: '#78716C',
              lineHeight: 22,
              marginBottom: 12,
            }}>
              No delivery address saved yet.
              Add an address for faster checkout.
            </Text>
          )}

          <CustomButton
            title={profile?.address ? 'Edit Address' : 'Add Address'}
            icon="location-outline"
            outline
            disabled={!profile}
            onPress={() => setEditing(true)}
          />
        </View>

        <Text style={styles.sectionTitle}>
          My Account
        </Text>

        <View style={styles.card}>
          {renderMenu(
            'receipt-outline',
            'My Orders',
            'View your order history',
            () => navigation.navigate('Orders')
          )}

          <View style={styles.divider} />

          {renderMenu(
            'bag-handle-outline',
            'My Shopping Bag',
            'View products in your cart',
            () => navigation.navigate('Cart')
          )}

          <View style={styles.divider} />

          {renderMenu(
            'compass-outline',
            'Continue Shopping',
            'Discover your next favourite',
            () => navigation.navigate('Explore')
          )}
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Ionicons
            name="log-out-outline"
            size={24}
            color="#DC2626"
          />

          <Text style={styles.logoutText}>
            Sign Out
          </Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>
            ShopEase<Text style={styles.gold}>.</Text>
          </Text>

          <Text style={styles.footerText}>
            ELEVATE YOUR EVERYDAY
          </Text>

          <Text style={styles.version}>
            Version 1.0.0
          </Text>
        </View>
      </ScrollView>

      <EditProfileModal
        visible={editing}
        profile={profile}
        onClose={() => setEditing(false)}
        onSaved={async (updatedProfile) => {
          setProfile(updatedProfile);
          await updateUser(updatedProfile);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F0E8',
  },
  content: {
    padding: 20,
    paddingBottom: 30,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92744E',
    letterSpacing: 2,
    marginTop: 10,
  },
  heading: {
    fontSize: 38,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -1.5,
    marginTop: 6,
  },
  gold: {
    color: '#C5A880',
  },
  subtitle: {
    color: '#78716C',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 5,
    marginBottom: 25,
  },
  profileCard: {
    backgroundColor: '#1C1917',
    borderRadius: 25,
    padding: 28,
    alignItems: 'center',
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#C5A880',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#92744E',
    marginBottom: 17,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1C1917',
  },
  profileName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  profileEmail: {
    color: '#D6CEC2',
    fontSize: 13,
    marginTop: 7,
    textAlign: 'center',
  },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#37312A',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 18,
  },
  memberText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: '#C5A880',
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -0.5,
    marginTop: 28,
    marginBottom: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E7E0D6',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingVertical: 12,
  },
  infoIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#F5F0E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoLabel: {
    color: '#78716C',
    fontSize: 11,
    marginBottom: 5,
  },
  infoValue: {
    color: '#1C1917',
    fontSize: 15,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#E7E0D6',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  menuIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#E7DED0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuTitle: {
    color: '#1C1917',
    fontSize: 15,
    fontWeight: '700',
  },
  menuDescription: {
    color: '#78716C',
    fontSize: 11,
    marginTop: 5,
  },
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 16,
    padding: 18,
    marginTop: 25,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#DC2626',
  },
  footer: {
    alignItems: 'center',
    marginTop: 35,
    marginBottom: 10,
  },
  footerBrand: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -1,
  },
  footerText: {
    fontSize: 9,
    color: '#92744E',
    letterSpacing: 2,
    marginTop: 8,
  },
  version: {
    color: '#A8A29E',
    fontSize: 11,
    marginTop: 12,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 13,
    marginBottom: 15,
  },
});
