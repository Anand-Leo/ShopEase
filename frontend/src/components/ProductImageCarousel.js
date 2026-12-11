import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ProductImageCarousel({
  product,
  discount = 0,
}) {
  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [width, setWidth] = useState(0);

  const images = [...new Set([
    product.imageUrl,
    ...(product.galleryImages || '').split(','),
  ].map(url => url?.trim()).filter(Boolean))];

  const goToImage = (index) => {
    if (!width) return;

    scrollRef.current?.scrollTo({
      x: index * width,
      animated: true,
    });

    setActiveIndex(index);
  };

  const handleScroll = (event) => {
    if (!width) return;

    const index = Math.round(
      event.nativeEvent.contentOffset.x / width
    );

    setActiveIndex(
      Math.max(0, Math.min(index, images.length - 1))
    );
  };

  return (
    <View>
      <View
        style={styles.container}
        onLayout={(event) => {
          const nextWidth = event.nativeEvent.layout.width;

          if (nextWidth !== width) {
            setWidth(nextWidth);
            setActiveIndex(0);
            scrollRef.current?.scrollTo({
              x: 0,
              animated: false,
            });
          }
        }}
      >
        {images.length === 0 ? (
          <View style={styles.placeholder}>
            <Ionicons
              name="image-outline"
              size={50}
              color="#92744E"
            />
            <Text style={styles.hint}>
              Image unavailable
            </Text>
          </View>
        ) : width > 0 && (
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={handleScroll}
            style={{ flex: 1 }}
          >
            {images.map((url, index) => (
              <GalleryImage
                key={url}
                url={url}
                width={width}
                label={`${product.name}, image ${index + 1}`}
              />
            ))}
          </ScrollView>
        )}

        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.badgeText}>
              {discount}% OFF
            </Text>
          </View>
        )}

        {images.length > 0 && (
          <View style={styles.counter}>
            <Text style={styles.badgeText}>
              {activeIndex + 1} / {images.length}
            </Text>
          </View>
        )}

        {activeIndex > 0 && (
          <TouchableOpacity
            style={[styles.arrow, styles.leftArrow]}
            onPress={() => goToImage(activeIndex - 1)}
            accessibilityLabel="Previous product image"
          >
            <Ionicons
              name="chevron-back"
              size={22}
              color="#1C1917"
            />
          </TouchableOpacity>
        )}

        {activeIndex < images.length - 1 && (
          <TouchableOpacity
            style={[styles.arrow, styles.rightArrow]}
            onPress={() => goToImage(activeIndex + 1)}
            accessibilityLabel="Next product image"
          >
            <Ionicons
              name="chevron-forward"
              size={22}
              color="#1C1917"
            />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.indicators}>
        {images.map((url, index) => (
          <TouchableOpacity
            key={url}
            onPress={() => goToImage(index)}
            style={styles.dotButton}
            accessibilityLabel={`Show image ${index + 1}`}
            accessibilityRole="button"
            accessibilityState={{
              selected: activeIndex === index,
            }}
          >
            <View style={[
              styles.dot,
              activeIndex === index && styles.activeDot,
            ]} />
          </TouchableOpacity>
        ))}
      </View>

      {images.length > 1 && (
        <Text style={styles.hint}>
          Swipe to explore product images
        </Text>
      )}
    </View>
  );
}

function GalleryImage({ url, width, label }) {
  const [failed, setFailed] = useState(false);

  return (
    <View style={{ width, height: '100%' }}>
      {failed ? (
        <View style={styles.placeholder}>
          <Ionicons
            name="image-outline"
            size={50}
            color="#92744E"
          />
          <Text style={styles.hint}>
            Image unavailable
          </Text>
        </View>
      ) : (
        <Image
          source={{ uri: url }}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel={label}
          onError={() => setFailed(true)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 1.05,
    borderRadius: 24,
    backgroundColor: '#E7DED0',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  counter: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    backgroundColor: 'rgba(28,25,23,0.8)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  arrow: {
    position: 'absolute',
    top: '50%',
    marginTop: -18,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  leftArrow: {
    left: 12,
  },
  rightArrow: {
    right: 12,
  },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  dotButton: {
    padding: 7,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#D6D3D1',
  },
  activeDot: {
    width: 24,
    backgroundColor: '#C5A880',
  },
  hint: {
    fontSize: 11,
    color: '#78716C',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
});
