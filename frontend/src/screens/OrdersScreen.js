import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import api, { getErrorMessage } from '../services/api';
import CustomButton from '../components/CustomButton';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';

const formatPrice = (amount) =>
  '\u20B9' + Number(amount || 0).toLocaleString('en-IN');

const formatDate = (date) => {
  if (!date) return 'Not available';

  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const statusColors = {
  PLACED: '#92744E',
  CONFIRMED: '#2563EB',
  SHIPPED: '#2563EB',
  DELIVERED: '#16A34A',
  CANCELLED: '#DC2626',
};

export default function OrdersScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [expanded, setExpanded] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setError('');

    try {
      const response = await api.get('/order');
      setOrders(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  const refresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const toggleOrder = (id) => {
    setExpanded((previous) => ({
      ...previous,
      [id]: !previous[id],
    }));
  };

  const renderOrder = (order) => {
    const isExpanded = expanded[order.orderId];
    const status = order.status || 'PLACED';
    const statusColor = statusColors[status] || '#78716C';

    const itemCount = (order.items || []).reduce(
      (total, item) => total + Number(item.quantity || 0),
      0
    );

    return (
      <View key={order.orderId} style={styles.card}>
        <View style={styles.orderHeader}>
          <View style={styles.orderIcon}>
            <Ionicons
              name="receipt-outline"
              size={25}
              color="#92744E"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.orderId}>
              Order #{order.orderId}
            </Text>

            <Text style={styles.date}>
              {formatDate(order.createdAt)}
            </Text>
          </View>

          <View style={[
            styles.statusBadge,
            { backgroundColor: statusColor + '18' },
          ]}>
            <View style={[
              styles.statusDot,
              { backgroundColor: statusColor },
            ]} />

            <Text style={[
              styles.statusText,
              { color: statusColor },
            ]}>
              {status}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {(order.items || []).map((item, index) => (
          <View
            key={item.id || index}
            style={styles.productRow}
          >
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.productImage}
              resizeMode="cover"
            />

            <View style={{ flex: 1 }}>
              <Text
                style={styles.productName}
                numberOfLines={2}
              >
                {item.name || item.productName}
              </Text>

              <Text style={styles.productQuantity}>
                Qty: {item.quantity}
              </Text>
            </View>

            <Text style={styles.productPrice}>
              {formatPrice(item.subtotal)}
            </Text>
          </View>
        ))}

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <View>
            <Text style={styles.label}>
              Total Amount
            </Text>

            <Text style={styles.itemCount}>
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </Text>
          </View>

          <Text style={styles.totalAmount}>
            {formatPrice(order.totalAmount)}
          </Text>
        </View>

        {isExpanded && (
          <View style={styles.details}>
            <View style={styles.detailHeader}>
              <Ionicons
                name="location-outline"
                size={21}
                color="#92744E"
              />

              <Text style={styles.detailTitle}>
                Delivery Address
              </Text>
            </View>

            <Text style={styles.customerName}>
              {order.customerName}
            </Text>

            <Text style={styles.detailText}>
              {order.address}
            </Text>

            <Text style={styles.detailText}>
              {order.city}, {order.state} - {order.pincode}
            </Text>

            <Text style={styles.detailText}>
              Mobile: {order.phone}
            </Text>

            <View style={styles.divider} />

            <View style={styles.detailHeader}>
              <Ionicons
                name="wallet-outline"
                size={21}
                color="#92744E"
              />

              <Text style={styles.detailTitle}>
                Payment Information
              </Text>
            </View>

            <View style={styles.paymentRow}>
              <Text style={styles.label}>
                Payment Method
              </Text>

              <Text style={styles.paymentValue}>
                {order.paymentMethod === 'COD'
                  ? 'Cash on Delivery'
                  : order.paymentMethod}
              </Text>
            </View>

            <View style={styles.paymentRow}>
              <Text style={styles.label}>
                Payment Status
              </Text>

              <Text style={[
                styles.paymentValue,
                {
                  color: order.paymentStatus === 'PAID'
                    ? '#16A34A'
                    : '#92744E',
                },
              ]}>
                {order.paymentStatus || 'PENDING'}
              </Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={styles.detailsButton}
          onPress={() => toggleOrder(order.orderId)}
        >
          <Text style={styles.detailsButtonText}>
            {isExpanded ? 'Hide Details' : 'View Order Details'}
          </Text>

          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={19}
            color="#1C1917"
          />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('Main', {
                screen: 'Profile',
              });
            }
          }}
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color="#1C1917"
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>My Orders</Text>

        <View style={{ width: 44 }} />
      </View>

      {loading ? (
        <Loader message="Loading your orders..." />
      ) : error ? (
        <View style={styles.errorContainer}>
          <Ionicons
            name="cloud-offline-outline"
            size={55}
            color="#92744E"
          />

          <Text style={styles.sectionTitle}>
            Unable to load orders
          </Text>

          <Text style={styles.detailText}>{error}</Text>

          <CustomButton
            title="Try Again"
            onPress={() => {
              setLoading(true);
              loadOrders();
            }}
          />
        </View>
      ) : orders.length === 0 ? (
        <EmptyState
          icon="receipt-outline"
          title="No orders yet"
          description="Your shopping journey starts here. Explore our collection and place your first order."
          buttonTitle="Start Shopping"
          onPress={() =>
            navigation.navigate('Main', {
              screen: 'Explore',
            })
          }
        />
      ) : (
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
            YOUR SHOPPING JOURNEY
          </Text>

          <Text style={styles.heading}>
            Order History<Text style={styles.gold}>.</Text>
          </Text>

          <Text style={styles.subtitle}>
            Keep track of everything you have ordered.
          </Text>

          <View style={styles.overview}>
            <View style={styles.overviewIcon}>
              <Ionicons
                name="cube-outline"
                size={29}
                color="#1C1917"
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.overviewCount}>
                {orders.length}
              </Text>

              <Text style={styles.overviewLabel}>
                Total Orders
              </Text>
            </View>

            <Ionicons
              name="receipt-outline"
              size={32}
              color="#C5A880"
            />
          </View>

          <Text style={styles.sectionTitle}>
            Recent Orders
          </Text>

          {orders.map(renderOrder)}

          <CustomButton
            title="Continue Shopping"
            outline
            icon="bag-handle-outline"
            onPress={() =>
              navigation.navigate('Main', {
                screen: 'Explore',
              })
            }
          />
        </ScrollView>
      )}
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1C1917',
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92744E',
    letterSpacing: 2,
  },
  heading: {
    fontSize: 35,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -1.5,
    marginTop: 8,
  },
  gold: {
    color: '#C5A880',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 21,
    color: '#78716C',
    marginTop: 8,
    marginBottom: 22,
  },
  overview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    backgroundColor: '#1C1917',
    borderRadius: 20,
    padding: 20,
  },
  overviewIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: '#C5A880',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overviewCount: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  overviewLabel: {
    fontSize: 12,
    color: '#D6CEC2',
    marginTop: 3,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C1917',
    marginTop: 25,
    marginBottom: 15,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E7E0D6',
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  orderIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#F5F0E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderId: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1C1917',
  },
  date: {
    fontSize: 11,
    color: '#78716C',
    marginTop: 5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 20,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#E7E0D6',
    marginVertical: 15,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  productImage: {
    width: 65,
    height: 70,
    borderRadius: 11,
    backgroundColor: '#E7DED0',
  },
  productName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1917',
  },
  productQuantity: {
    fontSize: 12,
    color: '#78716C',
    marginTop: 6,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    color: '#78716C',
  },
  itemCount: {
    fontSize: 11,
    color: '#78716C',
    marginTop: 5,
  },
  totalAmount: {
    fontSize: 25,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -0.5,
  },
  details: {
    backgroundColor: '#F5F0E8',
    borderRadius: 14,
    padding: 15,
    marginTop: 17,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  detailTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
  },
  customerName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
    marginBottom: 5,
  },
  detailText: {
    fontSize: 12,
    color: '#78716C',
    lineHeight: 21,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginVertical: 7,
  },
  paymentValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1C1917',
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E7E0D6',
    borderRadius: 12,
    padding: 13,
    marginTop: 18,
  },
  detailsButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1917',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 25,
    gap: 15,
  },
});
