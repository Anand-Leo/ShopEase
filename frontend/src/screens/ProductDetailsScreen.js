import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import productService from '../services/productService';
import { getErrorMessage } from '../services/api';
import { useCart } from '../context/CartContext';

import CustomButton from '../components/CustomButton';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';

const formatPrice = (price) =>
  '₹' + Number(price || 0).toLocaleString('en-IN');

export default function ProductDetailsScreen({ navigation, route }) {
  const { productId } = route.params;
  const { addToCart, totalItems, items } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const loadProduct = async () => {
    setLoading(true);
    setError('');
    setQuantity(1);

    try {
      const data = await productService.getById(productId);
      setProduct(data);

      try {
        const products = await productService.getAll(data.category);

        setRelated(
          products.filter((item) => item.id !== data.id)
        );
      } catch {
        setRelated([]);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const inCart = (items || []).find(
    (item) => item.productId === product?.id
  )?.quantity || 0;

  const available = Math.max(
    0,
    Number(product?.stock || 0) - inCart
  );

  const handleAddToCart = async (buyNow = false) => {
    if (adding || quantity > available || available === 0) {
      return;
    }

    setAdding(true);

    try {
      await addToCart(product.id, quantity);

      Toast.show({
        type: 'success',
        text1: 'Added to your bag!',
        text2: product.name,
      });

      if (buyNow) {
        navigation.navigate('Main', { screen: 'Cart' });
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Unable to add product',
        text2: getErrorMessage(err),
      });
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <Loader message="Loading product details..." />;
  }

  if (error || !product) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Ionicons
          name="cloud-offline-outline"
          size={60}
          color="#92744E"
        />

        <Text style={styles.name}>
          Unable to load product
        </Text>

        <Text style={styles.description}>{error}</Text>

        <CustomButton title="Try Again" onPress={loadProduct} />

        <CustomButton
          title="Go Back"
          outline
          onPress={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const discount = product.originalPrice > product.price
    ? Math.round(
        ((product.originalPrice - product.price) /
          product.originalPrice) * 100
      )
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back-outline"
            size={25}
            color="#1C1917"
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Product Details</Text>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={() =>
            navigation.navigate('Main', { screen: 'Cart' })
          }
        >
          <Ionicons
            name="bag-handle-outline"
            size={24}
            color="#1C1917"
          />

          {totalItems > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{totalItems}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.productImage}
            resizeMode="cover"
          />

          {discount > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>
                {discount}% OFF
              </Text>
            </View>
          )}
        </View>

        <View style={styles.imageIndicator}>
          <View style={styles.activeDot} />
        </View>

        <View style={styles.categoryRow}>
          <Text style={styles.category}>
            {product.category?.toUpperCase()}
          </Text>

          <View style={styles.rating}>
            <Ionicons name="star" size={15} color="#D97706" />

            <Text style={styles.ratingText}>
              {Number(product.rating || 0).toFixed(1)}
            </Text>
          </View>
        </View>

        <Text style={styles.name}>{product.name}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>
            {formatPrice(product.price)}
          </Text>

          {discount > 0 && (
            <Text style={styles.originalPrice}>
              {formatPrice(product.originalPrice)}
            </Text>
          )}
        </View>

        {discount > 0 && (
          <Text style={styles.savings}>
            You save {formatPrice(
              product.originalPrice - product.price
            )}
          </Text>
        )}

        <View style={styles.divider} />

        <View style={styles.stockRow}>
          <View style={[
            styles.stockDot,
            {
              backgroundColor:
                product.stock > 0 ? '#16A34A' : '#DC2626',
            },
          ]} />

          <Text style={[
            styles.stockText,
            {
              color:
                product.stock > 0 ? '#16A34A' : '#DC2626',
            },
          ]}>
            {product.stock > 0
              ? `${product.stock} items in stock`
              : 'Out of stock'}
          </Text>
        </View>

        <View style={styles.quantityRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Quantity</Text>

            <Text style={styles.smallText}>
              {inCart > 0
                ? `${inCart} already in your bag`
                : 'Select your quantity'}
            </Text>
          </View>

          <View style={styles.quantityControl}>
            <TouchableOpacity
              style={styles.quantityButton}
              disabled={quantity <= 1 || adding}
              onPress={() =>
                setQuantity((value) => Math.max(1, value - 1))
              }
            >
              <Ionicons
                name="remove"
                size={22}
                color={quantity <= 1 ? '#A8A29E' : '#1C1917'}
              />
            </TouchableOpacity>

            <Text style={styles.quantityText}>{quantity}</Text>

            <TouchableOpacity
              style={styles.quantityButton}
              disabled={quantity >= available || adding}
              onPress={() =>
                setQuantity((value) =>
                  Math.min(available, value + 1)
                )
              }
            >
              <Ionicons
                name="add"
                size={22}
                color={
                  quantity >= available ? '#A8A29E' : '#1C1917'
                }
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>About this product</Text>

        <Text style={styles.description}>
          {product.description || 'Discover your new favourite.'}
        </Text>

        <View style={styles.benefits}>
          {[
            ['car-outline', 'Free Delivery'],
            ['shield-checkmark-outline', 'Secure Checkout'],
            ['cash-outline', 'Cash on Delivery'],
          ].map(([icon, label]) => (
            <View key={label} style={styles.benefit}>
              <Ionicons name={icon} size={25} color="#92744E" />

              <Text style={styles.benefitText}>{label}</Text>
            </View>
          ))}
        </View>

        {related.length > 0 && (
          <View style={{ marginTop: 28 }}>
            <Text style={styles.sectionTitle}>
              You may also like
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.relatedList}
            >
              {related.map((item) => (
                <View key={item.id} style={{ width: 165 }}>
                  <ProductCard
                    product={item}
                    onPress={() =>
                      navigation.push('ProductDetails', {
                        productId: item.id,
                      })
                    }
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.totalRow}>
          <Text style={styles.smallText}>Total Price</Text>

          <Text style={styles.totalPrice}>
            {formatPrice(product.price * quantity)}
          </Text>
        </View>

        <View style={styles.actionRow}>
          <View style={{ flex: 1 }}>
            <CustomButton
              title="Add to Cart"
              icon="bag-add-outline"
              outline
              disabled={
                adding || available === 0 || quantity > available
              }
              onPress={() => handleAddToCart(false)}
            />
          </View>

          <View style={{ flex: 1 }}>
            <CustomButton
              title="Buy Now"
              loading={adding}
              disabled={
                adding || available === 0 || quantity > available
              }
              onPress={() => handleAddToCart(true)}
            />
          </View>
        </View>
      </View>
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
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1917',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: '#C5A880',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1C1917',
  },
  content: {
    padding: 20,
    paddingBottom: 30,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1.05,
    borderRadius: 24,
    backgroundColor: '#E7DED0',
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: '#1C1917',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  imageIndicator: {
    alignItems: 'center',
    marginVertical: 16,
  },
  activeDot: {
    width: 22,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#C5A880',
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#92744E',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1917',
  },
  name: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -1,
    marginTop: 12,
    lineHeight: 36,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 15,
  },
  price: {
    fontSize: 29,
    fontWeight: '800',
    color: '#1C1917',
  },
  originalPrice: {
    fontSize: 18,
    color: '#A8A29E',
    textDecorationLine: 'line-through',
  },
  savings: {
    fontSize: 13,
    color: '#16A34A',
    fontWeight: '600',
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#E7E0D6',
    marginVertical: 22,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stockText: {
    fontSize: 13,
    fontWeight: '600',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -0.5,
  },
  smallText: {
    color: '#78716C',
    fontSize: 12,
    marginTop: 4,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E7E0D6',
  },
  quantityButton: {
    width: 42,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    minWidth: 30,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1917',
  },
  description: {
    color: '#78716C',
    fontSize: 14,
    lineHeight: 24,
    marginTop: 12,
  },
  benefits: {
    flexDirection: 'row',
    backgroundColor: '#E7DED0',
    borderRadius: 17,
    padding: 15,
    marginTop: 24,
  },
  benefit: {
    flex: 1,
    alignItems: 'center',
    gap: 9,
  },
  benefitText: {
    color: '#1C1917',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  relatedList: {
    gap: 12,
    paddingTop: 15,
    paddingBottom: 8,
  },
  bottomBar: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#E7E0D6',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalPrice: {
    fontSize: 23,
    fontWeight: '800',
    color: '#1C1917',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 25,
    gap: 18,
    backgroundColor: '#F5F0E8',
  },
});
