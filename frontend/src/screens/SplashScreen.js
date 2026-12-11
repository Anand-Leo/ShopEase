import React, { useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

export default function SplashScreen() {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.65)).current;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        tension: 45,
        useNativeDriver: true,
      }),
    ]);

    animation.start();
    return () => animation.stop();
  }, [fade, scale]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <Animated.View style={{
        opacity: fade,
        transform: [{ scale }],
        alignItems: 'center',
      }}>
        <View style={styles.logo}>
          <Ionicons name="bag-handle-outline" size={60} color="#1C1917" />
        </View>

        <Text style={styles.brand}>
          ShopEase<Text style={{ color: '#C5A880' }}>.</Text>
        </Text>

        <Text style={styles.tagline}>ELEVATE YOUR EVERYDAY</Text>
      </Animated.View>

      <Text style={styles.footer}>DISCOVER - SHOP - ENJOY</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1917',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 110,
    height: 110,
    backgroundColor: '#C5A880',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  brand: {
    color: '#FFFFFF',
    fontSize: 46,
    fontWeight: '800',
    letterSpacing: -2,
  },
  tagline: {
    color: '#C5A880',
    fontSize: 11,
    letterSpacing: 4,
    marginTop: 14,
  },
  footer: {
    position: 'absolute',
    bottom: 50,
    color: '#A8A29E',
    fontSize: 10,
    letterSpacing: 3,
  },
});
