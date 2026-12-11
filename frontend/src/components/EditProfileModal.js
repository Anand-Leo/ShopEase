import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import CustomInput from './CustomInput';
import CustomButton from './CustomButton';
import api, { getErrorMessage } from '../services/api';

const initialForm = {
  name: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
};

export default function EditProfileModal({
  visible,
  profile,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setForm({
        name: profile?.name || '',
        phone: profile?.phone || '',
        address: profile?.address || '',
        city: profile?.city || '',
        state: profile?.state || '',
        pincode: profile?.pincode || '',
      });

      setErrors({});
    }
  }, [visible, profile]);

  const updateField = (field, value) => {
    setForm(previous => ({
      ...previous,
      [field]: value,
    }));

    setErrors(previous => ({
      ...previous,
      [field]: '',
    }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Full name is required';
    }

    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number';
    }

    const addressFields = [
      'address', 'city', 'state', 'pincode'
    ];

    const hasAddress = addressFields.some(
      field => form[field].trim()
    );

    if (hasAddress) {
      addressFields.forEach(field => {
        if (!form[field].trim()) {
          nextErrors[field] = 'This field is required';
        }
      });

      if (!/^[1-9][0-9]{5}$/.test(form.pincode.trim())) {
        nextErrors.pincode = 'Enter a valid 6-digit PIN code';
      }
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const saveProfile = async () => {
    if (saving || !validate()) return;

    setSaving(true);

    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(
          ([key, value]) => [key, value.trim()]
        )
      );

      const response = await api.put('/profile', payload);

      onSaved(response.data);
      onClose();

      Toast.show({
        type: 'success',
        text1: 'Profile updated',
        text2: 'Your details have been saved successfully.',
      });

    } catch (error) {
      const fieldErrors = error.response?.data?.errors;

      if (fieldErrors) {
        setErrors(fieldErrors);
      }

      Toast.show({
        type: 'error',
        text1: 'Unable to save profile',
        text2: getErrorMessage(error),
      });

    } finally {
      setSaving(false);
    }
  };

  const renderInput = (field, label, icon, extra = {}) => (
    <CustomInput
      label={label}
      icon={icon}
      value={form[field]}
      onChangeText={value => updateField(field, value)}
      error={errors[field]}
      editable={!saving}
      {...extra}
    />
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={() => !saving && onClose()}
    >
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.closeButton}
              disabled={saving}
              onPress={onClose}
            >
              <Ionicons
                name="close"
                size={25}
                color="#1C1917"
              />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>
              Edit Profile
            </Text>

            <View style={{ width: 44 }} />
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.eyebrow}>
              MAKE IT PERSONAL
            </Text>

            <Text style={styles.heading}>
              Your Details<Text style={styles.gold}>.</Text>
            </Text>

            <Text style={styles.subtitle}>
              Update your personal information and save your
              delivery address for faster checkout.
            </Text>

            <Text style={styles.sectionTitle}>
              Personal Information
            </Text>

            <View style={styles.card}>
              {renderInput(
                'name',
                'Full Name',
                'person-outline',
                { maxLength: 100 }
              )}

              <CustomInput
                label="Email Address"
                icon="mail-outline"
                value={profile?.email || ''}
                editable={false}
              />

              <Text style={styles.hint}>
                Your registered email cannot be changed.
              </Text>

              {renderInput(
                'phone',
                'Mobile Number',
                'call-outline',
                {
                  keyboardType: 'phone-pad',
                  maxLength: 10,
                }
              )}
            </View>

            <Text style={styles.sectionTitle}>
              Default Delivery Address
            </Text>

            <View style={styles.notice}>
              <Ionicons
                name="information-circle-outline"
                size={23}
                color="#92744E"
              />

              <Text style={styles.noticeText}>
                Your saved address will automatically appear
                whenever you place an order.
              </Text>
            </View>

            <View style={styles.card}>
              {renderInput(
                'address',
                'House No. / Street / Area',
                'home-outline',
                {
                  multiline: true,
                  maxLength: 1000,
                }
              )}

              {renderInput(
                'city',
                'City',
                'business-outline',
                { maxLength: 100 }
              )}

              {renderInput(
                'state',
                'State',
                'map-outline',
                { maxLength: 100 }
              )}

              {renderInput(
                'pincode',
                'PIN Code',
                'location-outline',
                {
                  keyboardType: 'number-pad',
                  maxLength: 6,
                }
              )}
            </View>

            <TouchableOpacity
              disabled={saving}
              onPress={() => {
                setForm(previous => ({
                  ...previous,
                  address: '',
                  city: '',
                  state: '',
                  pincode: '',
                }));
                setErrors({});
              }}
              style={styles.clearButton}
            >
              <Ionicons
                name="trash-outline"
                size={18}
                color="#DC2626"
              />

              <Text style={styles.clearText}>
                Clear Saved Address
              </Text>
            </TouchableOpacity>
          </ScrollView>

          <View style={styles.bottom}>
            <CustomButton
              title="Save Changes"
              icon="checkmark-circle-outline"
              loading={saving}
              disabled={saving}
              onPress={saveProfile}
            />
          </View>
        </KeyboardAvoidingView>

        <Toast />
      </SafeAreaView>
    </Modal>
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
  closeButton: {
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
    paddingBottom: 30,
  },
  eyebrow: {
    color: '#92744E',
    fontSize: 10,
    fontWeight: '700',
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
    color: '#78716C',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
  },
  sectionTitle: {
    color: '#1C1917',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 25,
    marginBottom: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E7E0D6',
  },
  hint: {
    fontSize: 11,
    color: '#78716C',
    marginBottom: 8,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    backgroundColor: '#E7DED0',
    borderRadius: 13,
    marginBottom: 15,
  },
  noticeText: {
    flex: 1,
    color: '#92744E',
    fontSize: 12,
    lineHeight: 19,
  },
  clearButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    padding: 15,
    marginTop: 10,
  },
  clearText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
  },
  bottom: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E7E0D6',
    padding: 18,
  },
});
