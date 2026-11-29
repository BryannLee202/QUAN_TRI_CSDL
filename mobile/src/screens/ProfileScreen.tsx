/**
 * mobile/src/screens/ProfileScreen.tsx
 * Quản lý hồ sơ khách hàng & Cấu hình IP máy chủ Backend trực tiếp trên app
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { getServerUrl, setServerUrl, DEFAULT_SERVER_URL } from '../services/api';
import { COLORS, SHADOWS } from '../theme';

interface ProfileScreenProps {
  onOpenAuth: () => void;
}

export default function ProfileScreen({ onOpenAuth }: ProfileScreenProps) {
  const { user, logout } = useAuth();
  const [serverUrlInput, setServerUrlInput] = useState('');

  useEffect(() => {
    getServerUrl().then(setServerUrlInput);
  }, []);

  const handleSaveServerUrl = async () => {
    if (!serverUrlInput.trim()) return;
    await setServerUrl(serverUrlInput.trim());
    Alert.alert('Thành công', `Đã lưu địa chỉ máy chủ: ${serverUrlInput.trim()}`);
  };

  const handleResetServerUrl = async () => {
    await setServerUrl(DEFAULT_SERVER_URL);
    setServerUrlInput(DEFAULT_SERVER_URL);
    Alert.alert('Đã khôi phục', `Địa chỉ máy chủ mặc định: ${DEFAULT_SERVER_URL}`);
  };

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất khỏi ứng dụng không?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng Xuất',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Thẻ định danh người dùng */}
      <View style={[styles.profileCard, SHADOWS.card]}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarLargeText}>
            {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'M'}
          </Text>
        </View>

        <Text style={styles.userName}>{user?.fullName || 'Khách Hàng Chưa Đăng Nhập'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'Vui lòng đăng nhập để đồng bộ khay nấm'}</Text>

        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>
            {user ? (user.role === 'Admin' ? 'QUẢN TRỊ VIÊN' : user.role === 'Operator' ? 'KỸ THUẬT VIÊN' : 'KHÁCH HÀNG THÂN THIẾT') : 'CHẾ ĐỘ XEM THỬ'}
          </Text>
        </View>

        {!user && (
          <Pressable style={styles.loginNowBtn} onPress={onOpenAuth}>
            <Text style={styles.loginNowText}>Đăng Nhập Tài Khoản →</Text>
          </Pressable>
        )}
      </View>

      {/* Cấu hình kết nối Backend (Rất tiện khi test điện thoại thật qua WiFi) */}
      <View style={[styles.sectionCard, SHADOWS.card]}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionIcon}>📡</Text>
          <Text style={styles.sectionCardTitle}>Kết Nối Máy Chủ (Backend API)</Text>
        </View>
        <Text style={styles.sectionDesc}>
          Nhập IP máy tính của bạn khi chạy thử app trên điện thoại thật cùng mạng WiFi (VD: http://192.168.1.xxx:5000)
        </Text>

        <TextInput
          style={styles.serverInput}
          value={serverUrlInput}
          onChangeText={setServerUrlInput}
          placeholder="http://192.168.1.171:5000"
          placeholderTextColor={COLORS.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <View style={styles.serverBtnRow}>
          <Pressable style={styles.saveServerBtn} onPress={handleSaveServerUrl}>
            <Text style={styles.saveServerBtnText}>Lưu Cấu Hình IP</Text>
          </Pressable>
          <Pressable style={styles.resetServerBtn} onPress={handleResetServerUrl}>
            <Text style={styles.resetServerBtnText}>Mặc Định</Text>
          </Pressable>
        </View>
      </View>

      {/* Lợi ích hội viên VietGAP */}
      <View style={[styles.sectionCard, SHADOWS.card]}>
        <Text style={styles.sectionCardTitle}>Đặc Quyền Nông Trại Thông Minh</Text>
        <View style={styles.perkRow}>
          <Text style={styles.perkIcon}>🌱</Text>
          <View style={styles.perkTextContainer}>
            <Text style={styles.perkTitle}>Bảo hiểm sản lượng 100%</Text>
            <Text style={styles.perkSub}>Bù sản lượng nấm tươi nếu vụ mùa không đạt cam kết.</Text>
          </View>
        </View>

        <View style={styles.perkRow}>
          <Text style={styles.perkIcon}>❄️</Text>
          <View style={styles.perkTextContainer}>
            <Text style={styles.perkTitle}>Sấy thăng hoa công nghệ cao</Text>
            <Text style={styles.perkSub}>Giữ nguyên 99% dược chất Cordycepin và vitamin.</Text>
          </View>
        </View>

        <View style={styles.perkRow}>
          <Text style={styles.perkIcon}>🚚</Text>
          <View style={styles.perkTextContainer}>
            <Text style={styles.perkTitle}>Giao nấm tươi tận nhà</Text>
            <Text style={styles.perkSub}>Giao nhanh 2h sau khi kỹ thuật viên thu hoạch.</Text>
          </View>
        </View>
      </View>

      {/* Nút đăng xuất */}
      {user && (
        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutBtnText}>Đăng Xuất Khỏi Thiết Bị Này</Text>
        </Pressable>
      )}

      <Text style={styles.versionText}>MushroomCloud Mobile • Phiên bản 1.0 (Build 2026)</Text>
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
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    marginBottom: 20,
  },
  avatarLarge: {
    width: 68,
    height: 68,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.copperLight,
    marginBottom: 12,
  },
  avatarLargeText: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.copperLight,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 3,
  },
  userEmail: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 10,
  },
  roleBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400E',
    letterSpacing: 0.5,
  },
  loginNowBtn: {
    marginTop: 14,
    backgroundColor: COLORS.copper,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  loginNowText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  sectionCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  sectionCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  sectionDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginBottom: 12,
  },
  serverInput: {
    backgroundColor: COLORS.cardCream,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    marginBottom: 10,
  },
  serverBtnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  saveServerBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 8,
  },
  saveServerBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  resetServerBtn: {
    backgroundColor: COLORS.cardCream,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  resetServerBtnText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 12,
  },
  perkIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  perkTextContainer: {
    flex: 1,
  },
  perkTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  perkSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
  logoutBtn: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
    marginBottom: 16,
  },
  logoutBtnText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '800',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
});
