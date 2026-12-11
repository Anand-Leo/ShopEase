import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleLogin = async () => {
    const validation = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      validation.email = 'Enter a valid email address';
    }

    if (!password) {
      validation.password = 'Password is required';
    }

    setErrors(validation);

    if (Object.keys(validation).length) return;

    setLoading(true);

    try {
      await login(email.trim(), password);

      Toast.show({
        type: 'success',
        text1: 'Welcome back!',
        text2: 'Successfully signed in to ShopEase',
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Login failed',
        text2: getErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <Ionicons name="bag-handle-outline" size={27} color="#1C1917" />
          </View>

          <Text style={styles.brand}>
            ShopEase<Text style={{ color: '#C5A880' }}>.</Text>
          </Text>
        </View>

        <Text style={styles.eyebrow}>YOUR SHOPPING DESTINATION</Text>

        <Text style={styles.heading}>Welcome{'\n'}back.</Text>

        <Text style={styles.description}>
          Sign in to discover a world of premium products and effortless shopping.
        </Text>

        <View style={{ marginTop: 32 }}>
          <CustomInput
            label="Email Address"
            icon="mail-outline"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />

          <CustomInput
            label="Password"
            icon="lock-closed-outline"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
          />

          <TouchableOpacity
            style={{ alignSelf: 'flex-end', marginBottom: 24 }}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.link}>Forgot Password?</Text>
          </TouchableOpacity>

          <CustomButton
            title="Sign In"
            icon="arrow-forward-outline"
            loading={loading}
            onPress={handleLogin}
          />

          <View style={styles.divider}>
            <View style={styles.line} />
            <Text style={styles.or}>NEW TO SHOPEASE?</Text>
            <View style={styles.line} />
          </View>

          <CustomButton
            title="Create Account"
            outline
            onPress={() => navigation.navigate('Register')}
          />
        </View>

        <View style={styles.footer}>
          <Ionicons name="shield-checkmark-outline" size={17} color="#78716C" />
          <Text style={styles.footerText}>
            Your account, your shopping experience.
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
    flexGrow: 1,
    padding: 26,
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    backgroundColor: '#C5A880',
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  brand: {
    fontSize: 27,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -1,
  },
  eyebrow: {
    color: '#92744E',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 2,
    marginBottom: 12,
  },
  heading: {
    fontSize: 48,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -2,
    lineHeight: 52,
  },
  description: {
    color: '#78716C',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 15,
  },
  link: {
    color: '#92744E',
    fontWeight: '600',
    fontSize: 13,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 25,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#D6CEC2',
  },
  or: {
    color: '#78716C',
    fontSize: 10,
    letterSpacing: 1,
    marginHorizontal: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },
  footerText: {
    color: '#78716C',
    fontSize: 11,
    marginLeft: 7,
  },
});
