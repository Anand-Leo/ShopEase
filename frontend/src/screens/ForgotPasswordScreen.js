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

export default function ForgotPasswordScreen({ navigation }) {
  const { forgotPassword, resetPassword } = useAuth();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleForgotPassword = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrors({ email: 'Enter a valid email address' });
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      await forgotPassword(email.trim());

      setStep(2);

      Toast.show({
        type: 'success',
        text1: 'Reset request submitted',
        text2: 'Check the backend console for the demo token',
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Request failed',
        text2: getErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const validation = {};

    if (!token.trim()) {
      validation.token = 'Reset token is required';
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
      await resetPassword(token.trim(), password);

      Toast.show({
        type: 'success',
        text1: 'Password updated!',
        text2: 'You can now sign in with your new password',
      });

      navigation.navigate('Login');
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Password reset failed',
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
      >
        <TouchableOpacity
          style={styles.back}
          onPress={() => {
            if (step === 2) {
              setStep(1);
              setErrors({});
            } else {
              navigation.goBack();
            }
          }}
        >
          <Ionicons name="arrow-back" size={24} color="#1C1917" />
        </TouchableOpacity>

        <View style={styles.iconCircle}>
          <Ionicons
            name={step === 1 ? 'key-outline' : 'lock-open-outline'}
            size={44}
            color="#1C1917"
          />
        </View>

        <Text style={styles.eyebrow}>
          ACCOUNT RECOVERY · STEP {step} OF 2
        </Text>

        <Text style={styles.heading}>
          {step === 1 ? 'Forgot your\npassword?' : 'Create a new\npassword.'}
        </Text>

        <Text style={styles.description}>
          {step === 1
            ? 'Enter your registered email address to request a password reset.'
            : 'Enter your reset token and choose a new password.'}
        </Text>

        <View style={styles.form}>
          {step === 1 ? (
            <>
              <CustomInput
                label="Email Address"
                icon="mail-outline"
                placeholder="Enter registered email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
              />

              <CustomButton
                title="Request Reset Token"
                loading={loading}
                onPress={handleForgotPassword}
              />
            </>
          ) : (
            <>
              <View style={styles.notice}>
                <Ionicons
                  name="information-circle-outline"
                  size={22}
                  color="#92744E"
                />

                <Text style={styles.noticeText}>
                  Demo mode: If your account exists, the reset token
                  appears in the Spring Boot console.
                  It expires after 10 minutes.
                </Text>
              </View>

              <CustomInput
                label="Reset Token"
                icon="key-outline"
                placeholder="Paste your reset token"
                value={token}
                onChangeText={setToken}
                autoCapitalize="none"
                autoCorrect={false}
                error={errors.token}
              />

              <CustomInput
                label="New Password"
                icon="lock-closed-outline"
                placeholder="Enter new password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                error={errors.password}
              />

              <CustomInput
                label="Confirm Password"
                icon="lock-closed-outline"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                error={errors.confirmPassword}
              />

              <CustomButton
                title="Reset Password"
                loading={loading}
                onPress={handleResetPassword}
              />

              <TouchableOpacity
                style={styles.footer}
                disabled={loading}
                onPress={handleForgotPassword}
              >
                <Text style={styles.link}>Request a new token</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            style={styles.footer}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.link}>Back to Sign In</Text>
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
    marginBottom: 32,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 28,
    backgroundColor: '#E8DED0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },
  eyebrow: {
    color: '#92744E',
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: '600',
    marginBottom: 12,
  },
  heading: {
    fontSize: 40,
    fontWeight: '800',
    color: '#1C1917',
    letterSpacing: -2,
    lineHeight: 45,
  },
  description: {
    fontSize: 15,
    color: '#78716C',
    lineHeight: 23,
    marginTop: 14,
  },
  form: {
    marginTop: 30,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8DED0',
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    color: '#78716C',
    lineHeight: 19,
    marginLeft: 10,
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
  },
  link: {
    color: '#92744E',
    fontSize: 14,
    fontWeight: '600',
  },
});