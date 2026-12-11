import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleRegister = async () => {
    const validation = {};

    if (!name.trim()) {
      validation.name = 'Full name is required';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      validation.email = 'Enter a valid email address';
    }

    if (!/^\d{10}$/.test(phone)) {
      validation.phone = 'Enter a valid 10-digit phone number';
    }

    if (password.length < 8) {
      validation.password = 'Minimum 8 characters required';
    }

    if (password !== confirmPassword) {
      validation.confirmPassword = 'Passwords do not match';
    }

    setErrors(validation);

    if (Object.keys(validation).length > 0) return;

    setLoading(true);

    try {
      await register(
        name.trim(),
        email.trim(),
        password,
        phone
      );

      Toast.show({
        type: 'success',
        text1: 'Welcome to ShopEase!',
        text2: 'Your account has been created',
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Registration failed',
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
        <TouchableOpacity
          style={styles.back}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#1C1917" />
        </TouchableOpacity>

        <Text style={styles.eyebrow}>JOIN THE EXPERIENCE</Text>

        <Text style={styles.heading}>
          Create your{'\n'}account.
        </Text>

        <Text style={styles.description}>
          Your next favourite product is waiting for you.
        </Text>

        <View style={styles.form}>
          <CustomInput
            label="Full Name"
            icon="person-outline"
            placeholder="Enter your full name"
            value={name}
            onChangeText={setName}
            error={errors.name}
          />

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
            label="Phone Number"
            icon="call-outline"
            placeholder="Enter phone number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={10}
            error={errors.phone}
          />

          <CustomInput
            label="Password"
            icon="lock-closed-outline"
            placeholder="Minimum 8 characters"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
          />

          <CustomInput
            label="Confirm Password"
            icon="lock-closed-outline"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            error={errors.confirmPassword}
          />

          <CustomButton
            title="Create Account"
            icon="arrow-forward-outline"
            loading={loading}
            onPress={handleRegister}
          />

          <TouchableOpacity
            style={styles.footer}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.footerText}>
              Already have an account?{' '}
              <Text style={styles.link}>Sign In</Text>
            </Text>
          </TouchableOpacity>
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
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  eyebrow: {
    fontSize: 11,
    color: '#92744E',
    letterSpacing: 2,
    fontWeight: '600',
    marginBottom: 12,
  },
  heading: {
    fontSize: 42,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -2,
    lineHeight: 47,
  },
  description: {
    color: '#78716C',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 12,
  },
  form: {
    marginTop: 28,
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  footerText: {
    color: '#78716C',
    fontSize: 14,
  },
  link: {
    color: '#92744E',
    fontWeight: '700',
  },
});