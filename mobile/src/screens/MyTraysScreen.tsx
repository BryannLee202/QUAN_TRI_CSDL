/**
 * mobile/src/screens/MyTraysScreen.tsx
 * Quản lý danh sách khay nấm của khách hàng, tiến độ sinh trưởng,
 * Timelapse giả lập sinh học 14 ngày & Yêu cầu thu hoạch 1-chạm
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
  Modal,
  TouchableOpacity,
} from 'react-native';
import { getCustomerTraysApi, requestHarvestApi, CustomerTray } from '../services/api';
import { COLORS, SHADOWS } from '../theme';

export default function MyTraysScreen() {
  const [trays, setTrays] = useState<CustomerTray[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [requestingId, setRequestingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'ready' | 'growing'>('all');

  // Modal Timelapse & Chi tiết khay
  const [selectedTray, setSelectedTray] = useState<CustomerTray | null>(null);
  const [timelapseDay, setTimelapseDay] = useState<number>(7);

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
            const res = await requestHarvestApi(tray.trayId, tray.orderId);
            setRequestingId(null);
            Alert.alert('Thành công', res.message);
            fetchTrays();
            if (selectedTray?.trayId === tray.trayId) {
              setSelectedTray(null);
            }
          },
        },
      ]
    );
  };

  const filteredTrays = trays.filter((t) => {
    if (filter === 'ready') return t.status === 'HARVEST_READY';
    if (filter === 'growing') return t.status !== 'HARVEST_READY';
    return true;
  });

  const getTimelapseStage = (day: number) => {
    if (day <= 3) return { stage: 'Ủ Tơ / Cấy Giống', icon: '🧪', desc: 'Sợi nấm lan tỏa đều trên mùn cưa hữu cơ', coverage: '15%' };
    if (day <= 7) return { stage: 'Hình Thành Đinh Ghim', icon: '🌱', desc: 'Xuất hiện các nụ nấm non li ti trên bề mặt', coverage: '45%' };
    if (day <= 11) return { stage: 'Phát Triển Quả Thể', icon: '🍄', desc: 'Mũ nấm nở xòe, thân nấm chắc khỏe đạt chuẩn', coverage: '80%' };
    return { stage: 'Sẵn Sàng Thu Hoạch', icon: '⭐', desc: 'Dược chất tối đa, đường kính mũ nấm đạt tiêu chuẩn VietGAP', coverage: '100%' };
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.copper]} />}
      >
        <View style={styles.topInfoCard}>
          <Text style={styles.topTitle}>Khay Nấm Đang Thuê Của Bạn</Text>
          <Text style={styles.topSub}>
            Mỗi khay nấm đều được mã hóa QR, theo dõi vi khí hậu tự động theo tiêu chuẩn VietGAP.
          </Text>

          {/* Bộ lọc trạng thái */}
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
              onPress={() => setFilter('all')}
            >
              <Text style={[styles.filterChipText, filter === 'all' && styles.filterChipTextActive]}>
                Tất cả ({trays.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterChip, filter === 'ready' && styles.filterChipActive]}
              onPress={() => setFilter('ready')}
            >
              <Text style={[styles.filterChipText, filter === 'ready' && styles.filterChipTextActive]}>
                Sẵn thu hoạch ({trays.filter((t) => t.status === 'HARVEST_READY').length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterChip, filter === 'growing' && styles.filterChipActive]}
              onPress={() => setFilter('growing')}
            >
              <Text style={[styles.filterChipText, filter === 'growing' && styles.filterChipTextActive]}>
                Đang lớn ({trays.filter((t) => t.status !== 'HARVEST_READY').length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={COLORS.copper} />
            <Text style={styles.loadingText}>Đang đồng bộ khay nấm từ CSDL...</Text>
          </View>
        ) : filteredTrays.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🍄</Text>
            <Text style={styles.emptyTitle}>Không có khay nấm nào</Text>
            <Text style={styles.emptySub}>
              {filter === 'all'
                ? 'Hãy qua tab "Thuê Khay" để bắt đầu làm chủ khay nấm đầu tiên của bạn nhé!'
                : 'Không có khay nấm nào phù hợp với bộ lọc này.'}
            </Text>
          </View>
        ) : (
          filteredTrays.map((tray) => {
            const isReady = tray.status === 'HARVEST_READY';
            return (
              <View key={tray.trayId} style={[styles.trayCard, SHADOWS.card]}>
                {/* Card Header */}
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.trayCodeText}>{tray.trayCode}</Text>
                    <Text style={styles.speciesText}>{tray.speciesName}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: isReady ? COLORS.successBg : COLORS.warningBg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        { color: isReady ? COLORS.success : COLORS.warning },
                      ]}
                    >
                      {isReady ? 'SẴN THU HOẠCH' : 'ĐANG SINH TRƯỞNG'}
                    </Text>
                  </View>
                </View>

                {/* Progress bar */}
                <View style={styles.progressSection}>
                  <View style={styles.progressHeader}>
                    <Text style={styles.progressLabel}>Tiến độ chu kỳ nuôi trồng</Text>
                    <Text style={styles.progressPercent}>{tray.healthPercent || 75}%</Text>
                  </View>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${Math.min(tray.healthPercent || 75, 100)}%` },
                      ]}
                    />
                  </View>
                </View>

                {/* Vi khí hậu & dự kiến */}
                <View style={styles.statsRow}>
                  <View style={styles.statCol}>
                    <Text style={styles.statLabel}>Buồng nuôi</Text>
                    <Text style={styles.statVal}>{tray.roomName}</Text>
                  </View>
                  <View style={styles.statCol}>
                    <Text style={styles.statLabel}>Nhiệt độ / Độ ẩm</Text>
                    <Text style={styles.statVal}>{tray.currentTemp || 24.5}°C • {tray.currentHumidity || 88}%</Text>
                  </View>
                  <View style={styles.statCol}>
                    <Text style={styles.statLabel}>Thu hoạch dự kiến</Text>
                    <Text style={styles.statVal}>
                      {tray.estimatedHarvestDate ? new Date(tray.estimatedHarvestDate).toLocaleDateString('vi-VN') : '14 ngày'}
                    </Text>
                  </View>
                </View>

                {/* Nút hành động */}
                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.detailBtn}
                    onPress={() => {
                      setSelectedTray(tray);
                      setTimelapseDay(Math.max(1, Math.round(((tray.healthPercent || 75) / 100) * 14)));
                    }}
                  >
                    <Text style={styles.detailBtnText}>🔍 Xem Timelapse & Sinh Học</Text>
                  </TouchableOpacity>

                  <Pressable
                    style={[
                      styles.harvestBtn,
                      isReady ? styles.harvestBtnReady : styles.harvestBtnNormal,
                    ]}
                    onPress={() => handleHarvestRequest(tray)}
                    disabled={requestingId === tray.trayId}
                  >
                    {requestingId === tray.trayId ? (
                      <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                      <Text style={styles.harvestBtnText}>
                        {isReady ? '✂️ Yêu Cầu Thu Hoạch Ngay' : '🌱 Đặt Lịch Thu Hoạch Sớm'}
                      </Text>
                    )}
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Modal Chi Tiết Khay & Timelapse Giả Lập Sinh Học 14 Ngày */}
      <Modal visible={!!selectedTray} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {selectedTray && (
              <>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalTitle}>{selectedTray.trayCode}</Text>
                    <Text style={styles.modalSpecies}>{selectedTray.speciesName}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedTray(null)} style={styles.closeBtn}>
                    <Text style={styles.closeBtnText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  {/* Timelapse Box */}
                  <View style={styles.timelapseBox}>
                    <Text style={styles.timelapseHeading}>
                      🎬 TIMELAPSE SINH HỌC (NGÀY {timelapseDay}/14)
                    </Text>

                    {/* Stage Card */}
                    <View style={styles.stageCard}>
                      <Text style={styles.stageIcon}>{getTimelapseStage(timelapseDay).icon}</Text>
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.stageTitle}>{getTimelapseStage(timelapseDay).stage}</Text>
                        <Text style={styles.stageDesc}>{getTimelapseStage(timelapseDay).desc}</Text>
                      </View>
                    </View>

                    {/* Interactive Days Slider (Stepper) */}
                    <View style={styles.daySelectorRow}>
                      <TouchableOpacity
                        style={styles.dayStepBtn}
                        onPress={() => setTimelapseDay((prev) => Math.max(1, prev - 1))}
                      >
                        <Text style={styles.dayStepText}>◀ Ngày trước</Text>
                      </TouchableOpacity>

                      <View style={styles.dayDisplayBadge}>
                        <Text style={styles.dayDisplayText}>Ngày {timelapseDay}</Text>
                      </View>

                      <TouchableOpacity
                        style={styles.dayStepBtn}
                        onPress={() => setTimelapseDay((prev) => Math.min(14, prev + 1))}
                      >
                        <Text style={styles.dayStepText}>Ngày sau ▶</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Timelapse Metrics */}
                    <View style={styles.timelapseMetricsRow}>
                      <View style={styles.timelapseMetricCol}>
                        <Text style={styles.timelapseMetricLabel}>Độ che phủ quả thể</Text>
                        <Text style={styles.timelapseMetricVal}>
                          {getTimelapseStage(timelapseDay).coverage}
                        </Text>
                      </View>
                      <View style={styles.timelapseMetricCol}>
                        <Text style={styles.timelapseMetricLabel}>Tốc độ tăng trưởng</Text>
                        <Text style={styles.timelapseMetricVal}>+12.4 mm/ngày</Text>
                      </View>
                      <View style={styles.timelapseMetricCol}>
                        <Text style={styles.timelapseMetricLabel}>Chuẩn phòng sạch</Text>
                        <Text style={styles.timelapseMetricVal}>ISO Class 5</Text>
                      </View>
                    </View>
                  </View>

                  {/* Thông tin vi khí hậu & Tiêu chuẩn */}
                  <View style={styles.infoSection}>
                    <Text style={styles.infoSectionTitle}>Thông số vi khí hậu buồng nuôi</Text>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Nhiệt độ tối ưu:</Text>
                      <Text style={styles.infoValue}>24.5°C ± 0.5 (Cảm biến SHT31)</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Độ ẩm không khí:</Text>
                      <Text style={styles.infoValue}>88% RH (Siêu âm đa kênh)</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Nồng độ CO2:</Text>
                      <Text style={styles.infoValue}>680 ppm (Hút xả đối lưu NDIR)</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Truy xuất nguồn gốc:</Text>
                      <Text style={styles.infoValue}>Chuẩn VietGAP • CSDL ACID T-SQL</Text>
                    </View>
                  </View>
                </ScrollView>

                {/* Modal Footer Action */}
                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={styles.modalHarvestBtn}
                    onPress={() => handleHarvestRequest(selectedTray)}
                  >
                    <Text style={styles.modalHarvestBtnText}>✂️ Yêu Cầu Thu Hoạch Khay Này</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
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
    backgroundColor: COLORS.cardCream,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  topTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 4,
  },
  topSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  filterChipActive: {
    backgroundColor: COLORS.primaryDark,
    borderColor: COLORS.primaryDark,
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFF',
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
  cardActions: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingTop: 12,
    gap: 8,
  },
  detailBtn: {
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.cardCream,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    alignItems: 'center',
  },
  detailBtnText: {
    color: COLORS.copperDark,
    fontSize: 11,
    fontWeight: '700',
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
    backgroundColor: COLORS.primaryDark,
  },
  harvestBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: COLORS.cardWhite,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderCream,
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.copper,
  },
  modalSpecies: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.cardCream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 16,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  timelapseBox: {
    backgroundColor: COLORS.cardCream,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  timelapseHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.copperDark,
    marginBottom: 10,
  },
  stageCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardWhite,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  stageIcon: {
    fontSize: 28,
  },
  stageTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  stageDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    lineHeight: 16,
  },
  daySelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dayStepBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.cardWhite,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  dayStepText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.copperDark,
  },
  dayDisplayBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: COLORS.primaryDark,
    borderRadius: 10,
  },
  dayDisplayText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  timelapseMetricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.cardWhite,
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  timelapseMetricCol: {
    alignItems: 'center',
  },
  timelapseMetricLabel: {
    fontSize: 9,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  timelapseMetricVal: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  infoSection: {
    backgroundColor: COLORS.cardCream,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  infoSectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#EDE4D8',
  },
  infoLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  infoValue: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalFooter: {
    paddingTop: 12,
  },
  modalHarvestBtn: {
    backgroundColor: COLORS.success,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalHarvestBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
