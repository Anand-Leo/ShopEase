import { useFocusEffect as useProfileFocusEffect } from '@react-navigation/native';
import profileApi from '../services/api';

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import productService from '../services/productService';
import { getErrorMessage } from '../services/api';

import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import CustomButton from '../components/CustomButton';

const categoryIcons = {
  Electronics: 'headset-outline',
  Fashion: 'shirt-outline',
  Footwear: 'footsteps-outline',
  Accessories: 'watch-outline',
};

export default function HomeScreen({ navigation }) {
  const { user, updateUser } = useAuth();

  useProfileFocusEffect(
    React.useCallback(() => {
      let active = true;

      const refreshCustomerProfile = async () => {
        try {
          const response = await profileApi.get('/profile');

          if (active) {
            await updateUser(response.data);
          }
        } catch (error) {
          console.log('Profile refresh failed:', error.message);
        }
      };

      refreshCustomerProfile();

      return () => {
        active = false;
      };
    }, [user?.email])
  );

  const { totalItems } = useCart();

  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setError('');

    try {
      const [featuredData, trendingData, categoryData] =
        await Promise.all([
          productService.getFeatured(),
          productService.getTrending(),
          productService.getCategories(),
        ]);

      setFeatured(featuredData);
      setTrending(trendingData);
      setCategories(categoryData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const openProduct = (product) => {
    navigation.navigate('ProductDetails', {
      productId: product.id,
    });
  };

  const openExplore = (category = 'All') => {
    navigation.navigate('Explore', { category });
  };

  const renderProducts = (title, products) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>

        <TouchableOpacity onPress={() => openExplore()}>
          <Text style={styles.viewAll}>View All</Text>
        </TouchableOpacity>
      </View>

      {products.length === 0 ? (
        <Text style={styles.subtitle}>No products available.</Text>
      ) : (
        <View style={styles.productGrid}>
          {products.map((product) => (
            <View key={product.id} style={styles.productWrapper}>
              <ProductCard
                product={product}
                onPress={() => openProduct(product)}
              />
            </View>
          ))}
        </View>
      )}
    </View>
  );

  if (loading) {
    return <Loader message="Discovering products..." />;
  }

  if (error) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Ionicons
          name="cloud-offline-outline"
          size={64}
          color="#92744E"
        />

        <Text style={styles.sectionTitle}>
          Something went wrong
        </Text>

        <Text style={styles.errorText}>{error}</Text>

        <CustomButton
          title="Try Again"
          onPress={() => {
            setLoading(true);
            loadData();
          }}
        />
      </SafeAreaView>
    );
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
            onRefresh={onRefresh}
            colors={['#C5A880']}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>
              ShopEase<Text style={styles.gold}>.</Text>
            </Text>

            <Text style={styles.subtitle}>
              Good to see you, {user?.name?.split(' ')[0] || 'Shopper'}!
            </Text>
          </View>

          <TouchableOpacity
            style={styles.cartButton}
            onPress={() => navigation.navigate('Cart')}
          >
            <Ionicons
              name="bag-handle-outline"
              size={25}
              color="#1C1917"
            />

            {totalItems > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {totalItems}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => openExplore()}
        >
          <Ionicons
            name="search-outline"
            size={22}
            color="#78716C"
          />

          <Text style={styles.searchText}>
            Find your next favourite...
          </Text>

          <Ionicons
            name="options-outline"
            size={22}
            color="#1C1917"
          />
        </TouchableOpacity>

        <View style={styles.hero}>
          <View style={styles.heroContent}>
            <Text style={styles.heroLabel}>
              THE NEW COLLECTION
            </Text>

            <Text style={styles.heroTitle}>
              Elevate your everyday.
            </Text>

            <Text style={styles.heroDescription}>
              Discover premium essentials.
            </Text>

            <TouchableOpacity
              style={styles.shopButton}
              onPress={() => openExplore()}
            >
              <Text style={styles.shopButtonText}>
                Shop Now
              </Text>

              <Ionicons
                name="arrow-forward"
                size={16}
                color="#1C1917"
              />
            </TouchableOpacity>
          </View>

          <Image
            source={{
              uri: featured[0]?.imageUrl ||
                'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
            }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Shop by Category
            </Text>

            <TouchableOpacity onPress={() => openExplore()}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categories}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={styles.categoryItem}
                onPress={() => openExplore(category)}
              >
                <View style={styles.categoryIcon}>
                  <Ionicons
                    name={categoryIcons[category] || 'grid-outline'}
                    size={27}
                    color="#1C1917"
                  />
                </View>

                <Text style={styles.categoryName}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {renderProducts('Featured Products', featured)}

        <TouchableOpacity
          style={styles.offerBanner}
          onPress={() => openExplore()}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.offerLabel}>
              SPECIAL OFFERS
            </Text>

            <Text style={styles.offerTitle}>
              More style. Less spend.
            </Text>

            <Text style={styles.offerDescription}>
              Explore our discounted products.
            </Text>
          </View>

          <View style={styles.offerIcon}>
            <Ionicons
              name="pricetag-outline"
              size={34}
              color="#1C1917"
            />
          </View>
        </TouchableOpacity>

        {renderProducts('Trending Now', trending)}

        <View style={styles.footer}>
          <Ionicons
            name="shield-checkmark-outline"
            size={20}
            color="#92744E"
          />

          <Text style={styles.footerText}>
            Discover. Shop. Enjoy.
          </Text>
        </View>
      </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  brand: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -1.5,
  },
  gold: {
    color: '#C5A880',
  },
  subtitle: {
    fontSize: 13,
    color: '#78716C',
    marginTop: 3,
  },
  cartButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 4,
    backgroundColor: '#C5A880',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1C1917',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    height: 54,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E7E0D6',
    marginBottom: 22,
  },
  searchText: {
    flex: 1,
    color: '#78716C',
    fontSize: 13,
    marginLeft: 12,
  },
  hero: {
    flexDirection: 'row',
    backgroundColor: '#1C1917',
    borderRadius: 24,
    overflow: 'hidden',
    minHeight: 225,
  },
  heroContent: {
    flex: 1.2,
    padding: 18,
    justifyContent: 'center',
  },
  heroLabel: {
    color: '#C5A880',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 34,
    marginTop: 12,
  },
  heroDescription: {
    color: '#D6CEC2',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 9,
  },
  heroImage: {
    flex: 0.8,
    minWidth: 90,
  },
  shopButton: {
    backgroundColor: '#C5A880',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 17,
    gap: 8,
  },
  shopButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1C1917',
  },
  section: {
    marginTop: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -0.6,
  },
  viewAll: {
    color: '#92744E',
    fontWeight: '600',
    fontSize: 12,
  },
  categories: {
    gap: 18,
    paddingRight: 8,
  },
  categoryItem: {
    alignItems: 'center',
    width: 76,
  },
  categoryIcon: {
    width: 65,
    height: 65,
    borderRadius: 33,
    backgroundColor: '#E7DED0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
  },
  categoryName: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1C1917',
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  productWrapper: {
    width: '48%',
  },
  offerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E7DED0',
    borderRadius: 20,
    padding: 20,
    marginTop: 28,
  },
  offerLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92744E',
    letterSpacing: 2,
  },
  offerTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: '#1C1917',
    marginTop: 8,
    letterSpacing: -1,
  },
  offerDescription: {
    fontSize: 12,
    color: '#78716C',
    marginTop: 8,
  },
  offerIcon: {
    width: 65,
    height: 65,
    backgroundColor: '#C5A880',
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 35,
    gap: 8,
  },
  footerText: {
    color: '#78716C',
    fontSize: 12,
    letterSpacing: 1,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#F5F0E8',
    justifyContent: 'center',
    padding: 25,
    gap: 18,
  },
  errorText: {
    color: '#78716C',
    fontSize: 14,
    lineHeight: 22,
  },
});
