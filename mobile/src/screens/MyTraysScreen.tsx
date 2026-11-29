/**
 * mobile/src/screens/MyTraysScreen.tsx
 * Quản lý danh sách khay nấm của khách hàng, tiến độ sinh trưởng và yêu cầu thu hoạch
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { getCustomerTraysApi, requestHarvestApi, CustomerTray } from '../services/api';
import { COLORS, SHADOWS } from '../theme';

export default function MyTraysScreen() {
  const [trays, setTrays] = useState<CustomerTray[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [requestingId, setRequestingId] = useState<number | null>(null);

  const fetchTrays = async () => {
    try {
      const data = await getCustomerTraysApi();
      setTrays(data);
    } catch (e) {
      console.warn('Lỗi tải khay:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTrays();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTrays();
  };

  const handleHarvestRequest = (tray: CustomerTray) => {
    Alert.alert(
      'Xác nhận thu hoạch',
      `Bạn có muốn gửi yêu cầu thu hoạch cho khay [${tray.trayCode}] (${tray.speciesName}) ngay bây giờ không? Kỹ thuật viên sẽ thu hoạch và đóng gói chuyển phát tận nhà cho bạn.`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Thu Hoạch Ngay',
          style: 'default',
          onPress: async () => {
            setRequestingId(tray.trayId);
            const res = await requestHarvestApi(tray.trayId);
            setRequestingId(null);
            Alert.alert('Thành công', res.message);
            fetchTrays();
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.copper]} />}
    >
      <View style={styles.topInfoCard}>
        <Text style={styles.topTitle}>Khay Nấm Đang Thuê Của Bạn</Text>
        <Text style={styles.topSub}>
          Mỗi khay nấm đều được mã hóa QR, theo dõi vi khí hậu tự động theo tiêu chuẩn VietGAP.
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={COLORS.copper} />
          <Text style={styles.loadingText}>Đang đồng bộ khay nấm từ CSDL...</Text>
        </View>
      ) : trays.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyIcon}>🍄</Text>
          <Text style={styles.emptyTitle}>Chưa có khay nấm nào</Text>
          <Text style={styles.emptySub}>Hãy qua tab "Thuê Khay" để bắt đầu làm chủ khay nấm đầu tiên của bạn nhé!</Text>
        </View>
      ) : (
        trays.map((tray) => {
          const isReady = tray.status === 'HARVEST_READY';
          return (
            <View key={tray.trayId} style={[styles.trayCard, SHADOWS.card]}>
              {/* Card Header */}
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.trayCodeText}>{tray.trayCode}</Text>
                  <Text style={styles.speciesText}>{tray.speciesName}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: isReady ? COLORS.successBg : '#FEF3C7' }]}>
                  <Text style={[styles.statusBadgeText, { color: isReady ? '#065F46' : '#92400E' }]}>
                    {isReady ? 'SẴN SÀNG THU HOẠCH' : 'ĐANG PHÁT TRIỂN'}
                  </Text>
                </View>
              </View>

              {/* Tiến độ sinh trưởng */}
              <View style={styles.progressSection}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressLabel}>Độ phát triển sinh học:</Text>
                  <Text style={styles.progressPercent}>{tray.healthPercent}%</Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${tray.healthPercent}%` }]} />
                </View>
              </View>

              {/* Thông số vi khí hậu của khay */}
              <View style={styles.statsRow}>
                <View style={styles.statCol}>
                  <Text style={styles.statLabel}>Vị Trí Kệ</Text>
                  <Text style={styles.statVal}>Kệ {tray.rackNumber} • Tầng {tray.shelfLevel}</Text>
                </View>
                <View style={styles.statCol}>
                  <Text style={styles.statLabel}>Nhiệt Độ Khay</Text>
                  <Text style={styles.statVal}>{tray.currentTemp}°C</Text>
                </View>
                <View style={styles.statCol}>
                  <Text style={styles.statLabel}>Độ Ẩm Khay</Text>
                  <Text style={[styles.statVal, { color: COLORS.copper }]}>{tray.currentHumidity}%</Text>
                </View>
              </View>

              {/* Thời gian mùa vụ */}
              <View style={styles.timelineRow}>
                <Text style={styles.timelineText}>🌱 Cấy giống: {tray.plantedDate}</Text>
                <Text style={styles.timelineText}>
                  {isReady ? '🎉 Đạt độ nở chuẩn!' : `⏳ Còn ${tray.daysRemaining} ngày nữa`}
                </Text>
              </View>

              {/* Nút hành động */}
              <View style={styles.cardActions}>
                <Pressable
                  style={[styles.harvestBtn, isReady ? styles.harvestBtnReady : styles.harvestBtnNormal]}
                  onPress={() => handleHarvestRequest(tray)}
                  disabled={requestingId === tray.trayId}
                >
                  <Text style={styles.harvestBtnText}>
                    {requestingId === tray.trayId
                      ? 'Đang gửi...'
                      : isReady
                      ? '⚡ Bấm Thu Hoạch Ngay'
                      : 'Yêu Cầu Thu Hoạch Sớm'}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })
      )}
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
  topInfoCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    marginBottom: 16,
  },
  topTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  topSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  loadingBox: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  emptyBox: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: COLORS.cardWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  trayCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  trayCodeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.copper,
    letterSpacing: 0.5,
  },
  speciesText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  progressSection: {
    marginBottom: 14,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.success,
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EAE1D3',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.cardCream,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  statCol: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginBottom: 2,
    fontWeight: '600',
  },
  statVal: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  timelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  timelineText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  cardActions: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingTop: 12,
  },
  harvestBtn: {
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  harvestBtnReady: {
    backgroundColor: COLORS.success,
  },
  harvestBtnNormal: {
    backgroundColor: COLORS.primary,
  },
  harvestBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
