/**
 * mobile/src/screens/StoreScreen.tsx
 * Cửa hàng thuê khay nấm FaaS & Thanh toán trực tuyến qua QR
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { getPackagesListApi, confirmMobileRentalOrderApi, PackageOption } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { COLORS, SHADOWS } from '../theme';

export default function StoreScreen() {
  const { user } = useAuth();
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<PackageOption | null>(null);
  const [isPaymentModalVisible, setIsPaymentModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [txRef, setTxRef] = useState('');

  useEffect(() => {
    getPackagesListApi().then(setPackages);
  }, []);

  const handleOpenPayment = (pkg: PackageOption) => {
    // Tự sinh mã giao dịch duy nhất FT26... chuẩn PR #21
    const generatedRef = `FT26${Date.now().toString().slice(-7)}${Math.floor(100 + Math.random() * 900)}`;
    setTxRef(generatedRef);
    setSelectedPkg(pkg);
    setIsPaymentModalVisible(true);
  };

  const handleConfirmPaid = async () => {
    if (!selectedPkg || submitting) return;
    setSubmitting(true);
    try {
      const res = await confirmMobileRentalOrderApi({
        transactionRef: txRef,
        packageId: selectedPkg.packageId,
        itemName: selectedPkg.packageName,
        grossAmount: selectedPkg.pricePerCycle,
        customerName: user?.fullName || 'Khách Hàng Mobile',
        customerPhone: user?.phoneNumber || '0901234567',
        deliveryAddress: user?.address || '123 Đường Nấm Sạch, TP. Hồ Chí Minh',
      });
      setIsPaymentModalVisible(false);
      Alert.alert(
        'Đặt Thuê Thành Công! 🎉',
        `Mã giao dịch: ${res.transactionRef || txRef}\n${
          res.trayCode ? `Khay cấp phát: ${res.trayCode}\n` : ''
        }Khay nấm [${selectedPkg.packageName}] đã được ghi nhận vào CSDL MS SQL Server và đồng bộ sang trang Web. Bạn có thể theo dõi ngay tại tab "Khay Của Tôi".`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={[styles.headerBanner, SHADOWS.card]}>
        <Text style={styles.bannerTag}>DỊCH VỤ FARM-AS-A-SERVICE</Text>
        <Text style={styles.bannerTitle}>Thuê Khay Nấm Thông Minh</Text>
        <Text style={styles.bannerSub}>
          Chọn gói nấm yêu thích, nông trại sẽ thay bạn chăm sóc vô trùng bằng công nghệ IoT và giao nấm tươi chuẩn VietGAP tận cửa nhà.
        </Text>
      </View>

      <Text style={styles.sectionHeading}>Các Gói Nuôi Trồng Đang Mở</Text>

      {packages.map((pkg) => (
        <View key={pkg.packageId} style={[styles.pkgCard, SHADOWS.card]}>
          <View style={styles.pkgTopRow}>
            <View style={styles.pkgBadge}>
              <Text style={styles.pkgBadgeText}>{pkg.speciesName.toUpperCase()}</Text>
            </View>
            <Text style={styles.pkgPrice}>
              {pkg.pricePerCycle.toLocaleString('vi-VN')} đ<Text style={styles.cycleText}>/vụ</Text>
            </Text>
          </View>

          <Text style={styles.pkgName}>{pkg.packageName}</Text>
          <Text style={styles.pkgDesc}>{pkg.description}</Text>

          {/* Chỉ số năng suất */}
          <View style={styles.metricsBox}>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Chu kỳ thu hoạch</Text>
              <Text style={styles.metricVal}>{pkg.cycleDays} ngày</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Sản lượng cam kết</Text>
              <Text style={[styles.metricVal, { color: COLORS.copper }]}>
                {pkg.yieldMinKg} - {pkg.yieldMaxKg} kg
              </Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Buồng nuôi tiêu chuẩn</Text>
              <Text style={styles.metricVal}>{pkg.recommendedRoom}</Text>
            </View>
          </View>

          <Pressable style={styles.rentBtn} onPress={() => handleOpenPayment(pkg)}>
            <Text style={styles.rentBtnText}>Thuê Khay Này Ngay →</Text>
          </Pressable>
        </View>
      ))}

      {/* Modal Thanh Toán QR */}
      <Modal visible={isPaymentModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeaderTitle}>Thanh Toán Thuê Khay Nấm</Text>
            <Text style={styles.modalPkgName}>{selectedPkg?.packageName}</Text>
            
            <View style={styles.qrDisplayBox}>
              {/* Giả lập khung QR VietQR chuẩn ngân hàng */}
              <View style={styles.qrCodeGraphic}>
                <Text style={styles.qrIcon}>📱</Text>
                <Text style={styles.qrBankText}>VIETQR • MBBANK</Text>
                <Text style={styles.qrAccNum}>STK: 079206018003</Text>
                <Text style={styles.qrAccName}>LE MINH TAI</Text>
                <View style={styles.qrDivider} />
                <Text style={styles.qrAmount}>
                  {selectedPkg?.pricePerCycle.toLocaleString('vi-VN')} VNĐ
                </Text>
                <Text style={styles.qrRefCode}>Bút toán: {txRef}</Text>
              </View>
            </View>

            <Text style={styles.qrNote}>
              Hệ thống sẽ tự động kích hoạt khay nấm trong 30 giây sau khi chuyển khoản.
            </Text>

            <Pressable style={styles.confirmPayBtn} onPress={handleConfirmPaid}>
              <Text style={styles.confirmPayText}>Tôi Đã Chuyển Khoản Thành Công</Text>
            </Pressable>

            <Pressable style={styles.closeBtn} onPress={() => setIsPaymentModalVisible(false)}>
              <Text style={styles.closeBtnText}>Đóng</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 32,
  },
  headerBanner: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    marginBottom: 20,
  },
  bannerTag: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.copper,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  bannerSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  pkgCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    marginBottom: 16,
  },
  pkgTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pkgBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pkgBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#92400E',
  },
  pkgPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.copperDark,
  },
  cycleText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textMuted,
  },
  pkgName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  pkgDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  metricsBox: {
    backgroundColor: COLORS.cardCream,
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginBottom: 3,
  },
  metricVal: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  rentBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  rentBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    alignItems: 'center',
  },
  modalHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  modalPkgName: {
    fontSize: 13,
    color: COLORS.copper,
    fontWeight: '700',
    marginBottom: 16,
  },
  qrDisplayBox: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  qrCodeGraphic: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  qrIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  qrBankText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1E293B',
  },
  qrAccNum: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0284C7',
    marginTop: 2,
  },
  qrAccName: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
  },
  qrDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    width: 200,
    marginVertical: 8,
  },
  qrAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.primary,
  },
  qrRefCode: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '700',
    marginTop: 4,
  },
  qrNote: {
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 16,
  },
  confirmPayBtn: {
    width: '100%',
    backgroundColor: COLORS.success,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  confirmPayText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  closeBtn: {
    paddingVertical: 10,
  },
  closeBtnText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
});
