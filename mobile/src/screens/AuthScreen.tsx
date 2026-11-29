/**
 * mobile/src/screens/AuthScreen.tsx
 * Màn hình Đăng nhập / Đăng ký tài khoản khách hàng trên Mobile
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { COLORS, SHADOWS } from '../theme';

interface AuthScreenProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function AuthScreen({ onSuccess, onCancel }: AuthScreenProps) {
  const { login, register, quickLogin } = useAuth();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async () => {
    setErrorMsg('');
    if (!email.trim() || !password) {
      setErrorMsg('Vui lòng điền đầy đủ email và mật khẩu.');
      return;
    }

    setLoading(true);
    if (tab === 'login') {
      const res = await login(email.trim(), password);
      setLoading(false);
      if (res.success) {
        onSuccess();
      } else {
        setErrorMsg(res.message || 'Đăng nhập không thành công.');
      }
    } else {
      if (!fullName.trim()) {
        setLoading(false);
        setErrorMsg('Vui lòng nhập họ và tên của bạn.');
        return;
      }
      const res = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        phoneNumber: phoneNumber.trim(),
      });
      setLoading(false);
      if (res.success) {
        Alert.alert('Thành công', 'Đăng ký tài khoản thành công!');
        onSuccess();
      } else {
        setErrorMsg(res.message || 'Đăng ký không thành công.');
      }
    }
  };

  const handleDemoLogin = async (demoEmail: string, demoPass: string) => {
    setLoading(true);
    setErrorMsg('');
    await quickLogin(demoEmail, demoPass);
    setLoading(false);
    onSuccess();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Top Header Card */}
      <View style={[styles.headerBox, SHADOWS.card]}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoBadgeText}>MUSHROOMCLOUD • FAAS</Text>
        </View>
        <Text style={styles.title}>Nông Trại Nấm Thông Minh</Text>
        <Text style={styles.subTitle}>
          Đăng nhập để theo dõi trực tiếp khay nấm và vi khí hậu chuẩn VietGAP.
        </Text>

        {/* Tab switch */}
        <View style={styles.tabContainer}>
          <Pressable
            style={[styles.tabBtn, tab === 'login' && styles.tabBtnActive]}
            onPress={() => setTab('login')}
          >
            <Text style={[styles.tabBtnText, tab === 'login' && styles.tabBtnTextActive]}>
              Đăng Nhập
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tabBtn, tab === 'register' && styles.tabBtnActive]}
            onPress={() => setTab('register')}
          >
            <Text style={[styles.tabBtnText, tab === 'register' && styles.tabBtnTextActive]}>
              Đăng Ký
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Form Card */}
      <View style={[styles.formCard, SHADOWS.card]}>
        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {tab === 'register' && (
          <>
            <Text style={styles.inputLabel}>Họ và tên *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nguyễn Văn A"
              placeholderTextColor={COLORS.textMuted}
              value={fullName}
              onChangeText={setFullName}
            />

            <Text style={styles.inputLabel}>Số điện thoại</Text>
            <TextInput
              style={styles.input}
              placeholder="0912345678"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
            />
          </>
        )}

        <Text style={styles.inputLabel}>Email tài khoản *</Text>
        <TextInput
          style={styles.input}
          placeholder="admin@mushroomcloud.test"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.inputLabel}>Mật khẩu *</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••••••"
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Pressable style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitBtnText}>
              {tab === 'login' ? 'Đăng Nhập Ngay →' : 'Tạo Tài Khoản →'}
            </Text>
          )}
        </Pressable>

        {/* Nút hủy quay lại chế độ xem thử */}
        <Pressable style={styles.cancelBtn} onPress={onCancel}>
          <Text style={styles.cancelBtnText}>Bỏ qua (Xem thử với quyền khách) ✕</Text>
        </Pressable>
      </View>

      {/* Cụm Tài Khoản Dùng Thử 1-Click (Phục Vụ Chấm Đồ Án) */}
      <View style={[styles.demoCard, SHADOWS.small]}>
        <Text style={styles.demoTitle}>⚡ Tài Khoản Dùng Thử 1-Click (Kiểm Thử Đồ Án)</Text>
        <Text style={styles.demoSub}>Mật khẩu mặc định: Password123@</Text>

        <View style={styles.demoRow}>
          <Pressable
            style={[styles.demoBtn, { backgroundColor: '#EDE9FE' }]}
            onPress={() => handleDemoLogin('admin@mushroomcloud.test', 'Password123@')}
          >
            <Text style={[styles.demoBtnText, { color: '#6D28D9' }]}>Quản Trị Viên (Admin)</Text>
          </Pressable>

          <Pressable
            style={[styles.demoBtn, { backgroundColor: '#E0F2FE' }]}
            onPress={() => handleDemoLogin('customer1@mushroomcloud.test', 'Password123@')}
          >
            <Text style={[styles.demoBtnText, { color: '#0369A1' }]}>Khách Hàng (Customer)</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgCream,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 36,
    paddingBottom: 40,
  },
  headerBox: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    marginBottom: 16,
    alignItems: 'center',
  },
  logoBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  logoBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#92400E',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  subTitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: COLORS.cardCream,
    borderRadius: 12,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary,
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  tabBtnTextActive: {
    color: '#FFF',
  },
  formCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    marginBottom: 16,
  },
  errorBox: {
    backgroundColor: COLORS.dangerBg,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.danger,
    lineHeight: 16,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.cardCream,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    marginBottom: 12,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  cancelBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  demoCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  demoTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.copperDark,
    marginBottom: 2,
  },
  demoSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: 10,
  },
  demoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  demoBtn: {
    width: '48%',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  demoBtnText: {
    fontSize: 11,
    fontWeight: '800',
  },
});
