import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Modal,
  Pressable,
  RefreshControl,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import productService from '../services/productService';
import { getErrorMessage } from '../services/api';
import { useCart } from '../context/CartContext';

import ProductCard from '../components/ProductCard';
import CustomButton from '../components/CustomButton';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const sortOptions = [
  { label: 'Recommended', value: 'default' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Highest Rated', value: 'rating' },
  { label: 'Biggest Discount', value: 'discount' },
  { label: 'Name: A to Z', value: 'name' },
];

const getDiscount = (product) => {
  const original = Number(product.originalPrice);
  const price = Number(product.price);

  return original > price
    ? ((original - price) / original) * 100
    : 0;
};

export default function ProductsScreen({ navigation, route }) {
  const { totalItems } = useCart();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [category, setCategory] = useState(
    route.params?.category || 'All'
  );

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [showSort, setShowSort] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadProducts = async () => {
    setError('');

    try {
      const [productData, categoryData] = await Promise.all([
        productService.getAll(),
        productService.getCategories(),
      ]);

      setProducts(productData);
      setCategories(['All', ...categoryData]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (route.params?.category) {
      setCategory(route.params.category);
      setSearch('');
      navigation.setParams({ category: undefined });
    }
  }, [route.params?.category, navigation]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category !== 'All') {
      result = result.filter(
        (product) =>
          product.category?.toLowerCase() === category.toLowerCase()
      );
    }

    if (search.trim()) {
      const query = search.trim().toLowerCase();

      result = result.filter(
        (product) =>
          product.name?.toLowerCase().includes(query) ||
          product.category?.toLowerCase().includes(query)
      );
    }

    switch (sortBy) {
      case 'price_asc':
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;

      case 'price_desc':
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;

      case 'rating':
        result.sort(
          (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
        );
        break;

      case 'discount':
        result.sort((a, b) => getDiscount(b) - getDiscount(a));
        break;

      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [products, category, search, sortBy]);

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setSortBy('default');
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  if (loading) {
    return <Loader message="Loading our collection..." />;
  }

  if (error) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Ionicons
          name="cloud-offline-outline"
          size={60}
          color="#92744E"
        />

        <Text style={styles.heading}>Unable to load products</Text>
        <Text style={styles.subtitle}>{error}</Text>

        <CustomButton
          title="Try Again"
          onPress={() => {
            setLoading(true);
            loadProducts();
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
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>THE SHOPEASE COLLECTION</Text>
          <Text style={styles.heading}>Explore.</Text>
          <Text style={styles.subtitle}>
            Find something you will love.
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
              <Text style={styles.badgeText}>{totalItems}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={22}
            color="#78716C"
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            placeholderTextColor="#A8A29E"
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            returnKeyType="search"
          />

          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons
                name="close-circle"
                size={20}
                color="#78716C"
              />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowSort(true)}
        >
          <Ionicons
            name="options-outline"
            size={25}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>

      <View style={styles.categoryContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.categoryChip,
                category === item && styles.activeChip,
              ]}
              onPress={() => setCategory(item)}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === item && styles.activeChipText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.resultRow}>
        <Text style={styles.resultText}>
          {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'product' : 'products'}
        </Text>

        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => setShowSort(true)}
        >
          <Ionicons
            name="swap-vertical-outline"
            size={18}
            color="#92744E"
          />

          <Text style={styles.sortText}>
            {sortOptions.find((item) => item.value === sortBy)?.label}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.productList,
          filteredProducts.length === 0 && { flexGrow: 1 },
        ]}
        columnWrapperStyle={styles.productRow}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#C5A880']}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.productWrapper}>
            <ProductCard
              product={item}
              onPress={() =>
                navigation.navigate('ProductDetails', {
                  productId: item.id,
                })
              }
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="No products found"
            description="Try another search or change your filters."
            buttonTitle="Clear Filters"
            onPress={clearFilters}
          />
        }
      />

      <Modal
        visible={showSort}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSort(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={{ flex: 1 }}
            onPress={() => setShowSort(false)}
          />

          <SafeAreaView
            edges={['bottom']}
            style={styles.modalContent}
          >
            <View style={styles.handle} />

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sort Products</Text>

              <TouchableOpacity onPress={() => setShowSort(false)}>
                <Ionicons
                  name="close-outline"
                  size={27}
                  color="#1C1917"
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.subtitle}>
              Choose how to display your products.
            </Text>

            {sortOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.sortOption,
                  sortBy === option.value && styles.selectedOption,
                ]}
                onPress={() => {
                  setSortBy(option.value);
                  setShowSort(false);
                }}
              >
                <Text style={styles.optionText}>
                  {option.label}
                </Text>

                <Ionicons
                  name={
                    sortBy === option.value
                      ? 'radio-button-on'
                      : 'radio-button-off'
                  }
                  size={23}
                  color={
                    sortBy === option.value
                      ? '#92744E'
                      : '#A8A29E'
                  }
                />
              </TouchableOpacity>
            ))}

            <CustomButton
              title="Reset Filters"
              outline
              onPress={() => {
                clearFilters();
                setShowSort(false);
              }}
            />
          </SafeAreaView>
        </View>
      </Modal>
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 22,
  },
  eyebrow: {
    fontSize: 10,
    color: '#92744E',
    fontWeight: '700',
    letterSpacing: 2,
  },
  heading: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1.5,
    color: '#1C1917',
    marginTop: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#78716C',
    lineHeight: 20,
    marginTop: 5,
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
    right: -3,
    top: -3,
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
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    height: 54,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E7E0D6',
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1C1917',
    marginLeft: 10,
  },
  filterButton: {
    width: 54,
    height: 54,
    backgroundColor: '#1C1917',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryContainer: {
    marginTop: 20,
  },
  categoryList: {
    paddingHorizontal: 20,
    gap: 9,
  },
  categoryChip: {
    paddingHorizontal: 19,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#E7E0D6',
    backgroundColor: '#FFFFFF',
  },
  activeChip: {
    backgroundColor: '#1C1917',
    borderColor: '#1C1917',
  },
  categoryText: {
    color: '#78716C',
    fontSize: 12,
    fontWeight: '600',
  },
  activeChipText: {
    color: '#FFFFFF',
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 10,
  },
  resultText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#78716C',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sortText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92744E',
  },
  productList: {
    paddingHorizontal: 20,
    paddingBottom: 25,
  },
  productRow: {
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  productWrapper: {
    width: '48%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#F5F0E8',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
  },
  handle: {
    width: 42,
    height: 5,
    backgroundColor: '#CFC6B8',
    borderRadius: 5,
    alignSelf: 'center',
    marginBottom: 22,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: '#1C1917',
  },
  sortOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    marginTop: 9,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7E0D6',
  },
  selectedOption: {
    backgroundColor: '#E7DED0',
    borderColor: '#C5A880',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1C1917',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 25,
    gap: 18,
    backgroundColor: '#F5F0E8',
  },
});
