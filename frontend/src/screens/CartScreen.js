import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import { useCart } from '../context/CartContext';
import { getErrorMessage } from '../services/api';

import CustomButton from '../components/CustomButton';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';

const formatPrice = (amount) =>
  '\u20B9' + Number(amount || 0).toLocaleString('en-IN');

export default function CartScreen({ navigation }) {
  const {
    items,
    totalItems,
    totalAmount,
    loading,
    error,
    fetchCart,
    updateQuantity,
    removeItem,
  } = useCart();

  const [busy, setBusy] = React.useState(false);

  const refresh = async () => {
    try {
      await fetchCart();
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Unable to refresh cart',
        text2: getErrorMessage(err),
      });
    }
  };

  const changeQuantity = async (id, quantity) => {
    if (quantity < 1 || busy || loading) return;

    setBusy(true);

    try {
      await updateQuantity(id, quantity);
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Unable to update quantity',
        text2: getErrorMessage(err),
      });
    } finally {
      setBusy(false);
    }
  };

  const confirmRemove = (item) => {
    Alert.alert(
      'Remove Product',
      'Remove ' + item.name + ' from your shopping bag?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);

            try {
              await removeItem(item.id);

              Toast.show({
                type: 'success',
                text1: 'Product removed',
                text2: 'Your shopping bag has been updated.',
              });
            } catch (err) {
              Toast.show({
                type: 'error',
                text1: 'Unable to remove product',
                text2: getErrorMessage(err),
              });
            } finally {
              setBusy(false);
            }
          },
        },
      ]
    );
  };

  const renderItem = (item) => (
    <View key={item.id} style={styles.card}>
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('ProductDetails', {
            productId: item.productId,
          })
        }
      >
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.productImage}
          resizeMode="cover"
        />
      </TouchableOpacity>

      <View style={styles.productInfo}>
        <View style={styles.productHeader}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>

          <TouchableOpacity
            disabled={busy || loading}
            onPress={() => confirmRemove(item)}
            style={styles.removeButton}
          >
            <Ionicons
              name="trash-outline"
              size={20}
              color="#DC2626"
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.unitPrice}>
          {formatPrice(item.price)} / item
        </Text>

        <View style={styles.productBottom}>
          <View style={styles.quantityControl}>
            <TouchableOpacity
              disabled={item.quantity <= 1 || busy || loading}
              onPress={() =>
                changeQuantity(item.id, item.quantity - 1)
              }
              style={styles.quantityButton}
            >
              <Ionicons
                name="remove"
                size={19}
                color={item.quantity <= 1 ? '#C5C0B8' : '#1C1917'}
              />
            </TouchableOpacity>

            <Text style={styles.quantityText}>
              {item.quantity}
            </Text>

            <TouchableOpacity
              disabled={busy || loading}
              onPress={() =>
                changeQuantity(item.id, item.quantity + 1)
              }
              style={styles.quantityButton}
            >
              <Ionicons
                name="add"
                size={19}
                color="#1C1917"
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.itemTotal}>
            {formatPrice(item.subtotal)}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>
            YOUR SHOPPING BAG
          </Text>

          <Text style={styles.heading}>
            My Cart<Text style={{ color: '#C5A880' }}>.</Text>
          </Text>

          <Text style={styles.subtitle}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'} in your bag
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons
            name="bag-handle-outline"
            size={27}
            color="#1C1917"
          />
        </View>
      </View>

      {loading && items.length === 0 ? (
        <Loader message="Loading your shopping bag..." />
      ) : error && items.length === 0 ? (
        <View style={styles.errorContainer}>
          <Ionicons
            name="cloud-offline-outline"
            size={50}
            color="#92744E"
          />

          <Text style={styles.summaryTitle}>
            Unable to load cart
          </Text>

          <Text style={styles.subtitle}>
            {error}
          </Text>

          <CustomButton
            title="Try Again"
            onPress={refresh}
          />
        </View>
      ) : items.length === 0 ? (
        <EmptyState
          icon="bag-handle-outline"
          title="Your bag is empty"
          description="Discover something you love and add it to your shopping bag."
          buttonTitle="Explore Products"
          onPress={() => navigation.navigate('Explore')}
        />
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            refreshControl={
              <RefreshControl
                refreshing={loading && !busy}
                onRefresh={refresh}
                colors={['#C5A880']}
              />
            }
          >
            <View style={styles.deliveryBanner}>
              <View style={styles.deliveryIcon}>
                <Ionicons
                  name="car-outline"
                  size={25}
                  color="#92744E"
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.deliveryTitle}>
                  Free delivery on your order
                </Text>

                <Text style={styles.deliverySubtitle}>
                  A little extra from ShopEase.
                </Text>
              </View>

              <Ionicons
                name="checkmark-circle"
                size={23}
                color="#16A34A"
              />
            </View>

            {items.map(renderItem)}

            <TouchableOpacity
              style={styles.continueShopping}
              onPress={() => navigation.navigate('Explore')}
            >
              <Ionicons
                name="add-circle-outline"
                size={21}
                color="#92744E"
              />

              <Text style={styles.continueText}>
                Continue Shopping
              </Text>
            </TouchableOpacity>

            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>
                Order Summary
              </Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  Subtotal ({totalItems} items)
                </Text>

                <Text style={styles.summaryValue}>
                  {formatPrice(totalAmount)}
                </Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  Delivery Charges
                </Text>

                <Text style={styles.freeText}>
                  FREE
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>
                  Total Amount
                </Text>

                <Text style={styles.totalValue}>
                  {formatPrice(totalAmount)}
                </Text>
              </View>
            </View>

            <View style={styles.paymentNote}>
              <Ionicons
                name="cash-outline"
                size={22}
                color="#92744E"
              />

              <Text style={styles.paymentText}>
                Cash on Delivery available
              </Text>
            </View>
          </ScrollView>

          <View style={styles.bottomBar}>
            <View style={styles.bottomSummary}>
              <Text style={styles.summaryLabel}>
                Total Payable
              </Text>

              <Text style={styles.totalValue}>
                {formatPrice(totalAmount)}
              </Text>
            </View>

            <CustomButton
              title="Proceed to Checkout"
              icon="arrow-forward-outline"
              disabled={busy || loading}
              onPress={() => navigation.navigate('Checkout')}
            />
          </View>
        </>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92744E',
    letterSpacing: 2,
  },
  heading: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -1.5,
    marginTop: 5,
  },
  subtitle: {
    fontSize: 13,
    color: '#78716C',
    marginTop: 5,
  },
  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E7DED0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 25,
  },
  deliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E7DED0',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    marginBottom: 20,
  },
  deliveryIcon: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: '#F5F0E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1917',
  },
  deliverySubtitle: {
    fontSize: 11,
    color: '#78716C',
    marginTop: 4,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E7E0D6',
    gap: 12,
  },
  productImage: {
    width: 95,
    height: 110,
    borderRadius: 12,
    backgroundColor: '#E7DED0',
  },
  productInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  productHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
  },
  productName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#1C1917',
    lineHeight: 20,
  },
  removeButton: {
    padding: 4,
  },
  unitPrice: {
    color: '#78716C',
    fontSize: 12,
    marginVertical: 7,
  },
  productBottom: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E7E0D6',
    borderRadius: 10,
    backgroundColor: '#F5F0E8',
  },
  quantityButton: {
    width: 32,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    minWidth: 22,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
  },
  itemTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1C1917',
  },
  continueShopping: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  continueText: {
    color: '#92744E',
    fontSize: 13,
    fontWeight: '700',
  },
  summary: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E7E0D6',
  },
  summaryTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1C1917',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  summaryLabel: {
    fontSize: 13,
    color: '#78716C',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1917',
  },
  freeText: {
    color: '#16A34A',
    fontWeight: '700',
    fontSize: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#E7E0D6',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1917',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -0.5,
  },
  paymentNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
  },
  paymentText: {
    fontSize: 12,
    color: '#78716C',
  },
  bottomBar: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: '#E7E0D6',
  },
  bottomSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 25,
    gap: 15,
  },
});
