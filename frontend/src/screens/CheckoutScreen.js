import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

import api, { getErrorMessage } from '../services/api';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import EmptyState from '../components/EmptyState';

const formatPrice = (amount) =>
  '\u20B9' + Number(amount || 0).toLocaleString('en-IN');

export default function CheckoutScreen({ navigation }) {
  const { user } = useAuth();

  const {
    items,
    totalItems,
    totalAmount,
    clearLocalCart,
  } = useCart();

  const [form, setForm] = useState({
    customerName: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);
  const submitting = useRef(false);

  const [profileLoading, setProfileLoading] = useState(true);
  const [savedProfile, setSavedProfile] = useState(null);
  const [saveAddress, setSaveAddress] = useState(false);
  const [profileError, setProfileError] = useState('');
  const editedFields = useRef({});

  useEffect(() => {
    let active = true;

    const loadSavedProfile = async () => {
      try {
        const response = await api.get('/profile');

        if (!active) return;

        const profile = response.data;

        setSavedProfile(profile);

        const savedDetails = {
          customerName: profile.name || '',
          phone: profile.phone || '',
          address: profile.address || '',
          city: profile.city || '',
          state: profile.state || '',
          pincode: profile.pincode || '',
        };

        setForm(previous => {
          const next = { ...previous };

          Object.entries(savedDetails).forEach(([key, value]) => {
            if (!editedFields.current[key]) {
              next[key] = value;
            }
          });

          return next;
        });

      } catch (error) {
        if (!active) return;

        setProfileError(
          'Saved address could not be loaded. You can enter your delivery details manually.'
        );

      } finally {
        if (active) setProfileLoading(false);
      }
    };

    loadSavedProfile();

    return () => {
      active = false;
    };
  }, []);


  const updateField = (field, value) => {
    editedFields.current[field] = true;
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  const validate = () => {
    const validation = {};

    if (!form.customerName.trim()) {
      validation.customerName = 'Enter your full name';
    }

    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      validation.phone = 'Enter a valid 10-digit mobile number';
    }

    if (!form.address.trim()) {
      validation.address = 'Enter your delivery address';
    }

    if (!form.city.trim()) {
      validation.city = 'Enter your city';
    }

    if (!form.state.trim()) {
      validation.state = 'Enter your state';
    }

    if (!/^[1-9][0-9]{5}$/.test(form.pincode.trim())) {
      validation.pincode = 'Enter a valid 6-digit PIN code';
    }

    setErrors(validation);

    return Object.keys(validation).length === 0;
  };

  const placeOrder = async () => {
    if (submitting.current || items.length === 0) return;

    submitting.current = true;
    setLoading(true);

    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([key, value]) => [
          key,
          value.trim(),
        ])
      );

      const response = await api.post('/order', payload);

      let addressSaveFailed = false;

      if (saveAddress && savedProfile) {
        try {
          await api.put('/profile', {
            name: savedProfile.name,
            phone: savedProfile.phone,
            address: payload.address,
            city: payload.city,
            state: payload.state,
            pincode: payload.pincode,
          });
        } catch (saveError) {
          addressSaveFailed = true;
        }
      }

      setOrder(response.data);
      clearLocalCart();

      Toast.show({
        type: 'success',
        text1: 'Order placed successfully!',
        text2: addressSaveFailed ? 'Order placed, but address could not be saved.' : saveAddress ? 'Your delivery address has also been saved.' : 'Thank you for shopping with ShopEase.',
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Unable to place order',
        text2: getErrorMessage(error),
      });
    } finally {
      setLoading(false);
      submitting.current = false;
    }
  };

  const confirmOrder = () => {
    if (profileLoading || loading || submitting.current || !validate()) return;

    Alert.alert(
      'Confirm Your Order',
      'Place your order of ' + formatPrice(totalAmount) +
        ' using Cash on Delivery?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Place Order', onPress: placeOrder },
      ]
    );
  };

  if (order) {
    return (
      <SafeAreaView style={styles.successContainer}>
        <View style={styles.successIcon}>
          <Ionicons
            name="checkmark-circle"
            size={85}
            color="#16A34A"
          />
        </View>

        <Text style={styles.eyebrow}>
          THANK YOU FOR SHOPPING
        </Text>

        <Text style={styles.successHeading}>
          Order Placed!
        </Text>

        <Text style={styles.successDescription}>
          Your order has been received successfully.
          Thank you for choosing ShopEase.
        </Text>

        <View style={styles.successCard}>
          <Text style={styles.summaryLabel}>Order ID</Text>

          <Text style={styles.orderId}>
            #{order.orderId}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.summaryLabel}>
            Total Amount
          </Text>

          <Text style={styles.totalValue}>
            {formatPrice(order.totalAmount)}
          </Text>

          <Text style={styles.successStatus}>
            Cash on Delivery
          </Text>
        </View>

        <CustomButton
          title="View My Orders"
          icon="receipt-outline"
          onPress={() => navigation.replace('Orders')}
        />

        <CustomButton
          title="Continue Shopping"
          outline
          style={{ marginTop: 12 }}
          onPress={() =>
            navigation.navigate('Main', { screen: 'Home' })
          }
        />
      </SafeAreaView>
    );
  }

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState
          icon="bag-outline"
          title="Your cart is empty"
          description="Add products before placing an order."
          buttonTitle="Continue Shopping"
          onPress={() =>
            navigation.navigate('Main', { screen: 'Explore' })
          }
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          disabled={loading}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color="#1C1917"
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Checkout</Text>

        <View style={{ width: 44 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          <Text style={styles.eyebrow}>
            ALMOST THERE
          </Text>

          <Text style={styles.heading}>
            Complete your order.
          </Text>

          <Text style={styles.subtitle}>
            Just a few details and you are ready to go.
          </Text>

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name="location-outline"
                  size={24}
                  color="#92744E"
                />
              </View>

              <Text style={styles.sectionTitle}>
                Delivery Address
              </Text>
            </View>

            {profileLoading ? (
              <View style={{
                backgroundColor: '#F5F0E8',
                padding: 12,
                borderRadius: 12,
                marginBottom: 15,
              }}>
                <Text style={{ color: '#92744E', fontSize: 12 }}>
                  Loading your saved delivery details...
                </Text>
              </View>
            ) : profileError ? (
              <View style={{
                backgroundColor: '#FEF3C7',
                padding: 12,
                borderRadius: 12,
                marginBottom: 15,
              }}>
                <Text style={{ color: '#92400E', fontSize: 12 }}>
                  {profileError}
                </Text>
              </View>
            ) : savedProfile?.address ? (
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#F0FDF4',
                padding: 12,
                borderRadius: 12,
                marginBottom: 15,
                gap: 10,
              }}>
                <Ionicons
                  name="checkmark-circle"
                  size={23}
                  color="#16A34A"
                />

                <View style={{ flex: 1 }}>
                  <Text style={{
                    color: '#166534',
                    fontWeight: '700',
                    fontSize: 13,
                  }}>
                    Saved address loaded
                  </Text>

                  <Text style={{
                    color: '#15803D',
                    fontSize: 11,
                    marginTop: 4,
                  }}>
                    You can edit the details for this order.
                  </Text>
                </View>
              </View>
            ) : null}

            <CustomInput
              label="Full Name"
              icon="person-outline"
              placeholder="Enter your full name"
              value={form.customerName}
              onChangeText={(v) => updateField('customerName', v)}
              error={errors.customerName}
            />

            <CustomInput
              label="Mobile Number"
              icon="call-outline"
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
              value={form.phone}
              onChangeText={(v) => updateField('phone', v)}
              error={errors.phone}
            />

            <CustomInput
              label="Complete Address"
              icon="home-outline"
              placeholder="House no., street, locality"
              value={form.address}
              maxLength={1000}
              onChangeText={(v) => updateField('address', v)}
              error={errors.address}
            />

            <CustomInput
              label="City"
              icon="business-outline"
              placeholder="Enter city"
              value={form.city}
              onChangeText={(v) => updateField('city', v)}
              error={errors.city}
            />

            <CustomInput
              label="State"
              icon="map-outline"
              placeholder="Enter state"
              value={form.state}
              onChangeText={(v) => updateField('state', v)}
              error={errors.state}
            />

            <CustomInput
              label="PIN Code"
              icon="navigate-outline"
              placeholder="6-digit PIN code"
              keyboardType="number-pad"
              maxLength={6}
              value={form.pincode}
              onChangeText={(v) => updateField('pincode', v)}
              error={errors.pincode}
            />

            <TouchableOpacity
              activeOpacity={0.8}
              disabled={loading || profileLoading || !savedProfile}
              accessibilityRole="checkbox"
              accessibilityState={{
                checked: saveAddress,
                disabled: loading || profileLoading || !savedProfile,
              }}
              onPress={() => setSaveAddress(previous => !previous)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                backgroundColor: '#F5F0E8',
                borderWidth: 1,
                borderColor: saveAddress ? '#C5A880' : '#E7E0D6',
                borderRadius: 14,
                padding: 14,
                marginTop: 10,
                opacity: savedProfile ? 1 : 0.5,
              }}
            >
              <Ionicons
                name={saveAddress ? 'checkbox' : 'square-outline'}
                size={25}
                color={saveAddress ? '#92744E' : '#78716C'}
              />

              <View style={{ flex: 1 }}>
                <Text style={{
                  color: '#1C1917',
                  fontWeight: '700',
                  fontSize: 13,
                }}>
                  Save address for future orders
                </Text>

                <Text style={{
                  color: '#78716C',
                  fontSize: 11,
                  lineHeight: 17,
                  marginTop: 4,
                }}>
                  Use this delivery address for your next purchase.
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name="wallet-outline"
                  size={24}
                  color="#92744E"
                />
              </View>

              <Text style={styles.sectionTitle}>
                Payment Method
              </Text>
            </View>

            <View style={styles.paymentOption}>
              <Ionicons
                name="cash-outline"
                size={30}
                color="#92744E"
              />

              <View style={{ flex: 1 }}>
                <Text style={styles.paymentTitle}>
                  Cash on Delivery
                </Text>

                <Text style={styles.paymentDescription}>
                  Pay when your order arrives.
                </Text>
              </View>

              <Ionicons
                name="checkmark-circle"
                size={25}
                color="#16A34A"
              />
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name="receipt-outline"
                  size={24}
                  color="#92744E"
                />
              </View>

              <Text style={styles.sectionTitle}>
                Order Summary
              </Text>
            </View>

            {items.map((item) => (
              <View key={item.id} style={styles.orderItem}>
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.productImage}
                />

                <View style={{ flex: 1 }}>
                  <Text style={styles.productName}>
                    {item.name}
                  </Text>

                  <Text style={styles.summaryLabel}>
                    Quantity: {item.quantity}
                  </Text>
                </View>

                <Text style={styles.productPrice}>
                  {formatPrice(item.subtotal)}
                </Text>
              </View>
            ))}

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Subtotal ({totalItems} items)
              </Text>

              <Text style={styles.productPrice}>
                {formatPrice(totalAmount)}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Delivery Charges
              </Text>

              <Text style={styles.freeText}>FREE</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.sectionTitle}>
                Total Amount
              </Text>

              <Text style={styles.totalValue}>
                {formatPrice(totalAmount)}
              </Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Total Payable
            </Text>

            <Text style={styles.totalValue}>
              {formatPrice(totalAmount)}
            </Text>
          </View>

          <CustomButton
            title="Place Order"
            icon="checkmark-circle-outline"
            loading={loading}
            disabled={loading}
            onPress={confirmOrder}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F0E8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1C1917',
  },
  content: {
    padding: 20,
    paddingBottom: 30,
  },
  eyebrow: {
    color: '#92744E',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  heading: {
    fontSize: 35,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -1.5,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#78716C',
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 17,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E7E0D6',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 22,
  },
  sectionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F5F0E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C1917',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F0E8',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C5A880',
    padding: 14,
    gap: 12,
  },
  paymentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
  },
  paymentDescription: {
    fontSize: 11,
    color: '#78716C',
    marginTop: 5,
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
  },
  productImage: {
    width: 58,
    height: 65,
    borderRadius: 10,
    backgroundColor: '#E7DED0',
  },
  productName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1917',
    marginBottom: 5,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
  },
  summaryLabel: {
    fontSize: 13,
    color: '#78716C',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 9,
  },
  divider: {
    height: 1,
    backgroundColor: '#E7E0D6',
    marginVertical: 12,
  },
  freeText: {
    fontSize: 12,
    color: '#16A34A',
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 25,
    fontWeight: '800',
    color: '#1C1917',
  },
  bottomBar: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: '#E7E0D6',
  },
  successContainer: {
    flex: 1,
    backgroundColor: '#F5F0E8',
    justifyContent: 'center',
    padding: 25,
  },
  successIcon: {
    alignSelf: 'center',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  successHeading: {
    fontSize: 42,
    fontWeight: '800',
    color: '#1C1917',
    marginTop: 10,
    letterSpacing: -1.5,
  },
  successDescription: {
    fontSize: 14,
    color: '#78716C',
    lineHeight: 23,
    marginTop: 12,
  },
  successCard: {
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 20,
    marginVertical: 25,
    alignItems: 'center',
  },
  orderId: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1C1917',
    marginTop: 7,
  },
  successStatus: {
    color: '#16A34A',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 10,
  },
});
