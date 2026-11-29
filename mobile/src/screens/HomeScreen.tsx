/**
 * mobile/src/screens/HomeScreen.tsx
 * Màn hình Trang chủ Dashboard - Trực quan, hiện đại, thương hiệu Cà phê - Đồng ấm
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useSensor } from '../contexts/SensorContext';
import { COLORS, SHADOWS } from '../theme';

interface HomeScreenProps {
  onNavigateTab: (tabIndex: number) => void;
}

export default function HomeScreen({ onNavigateTab }: HomeScreenProps) {
  const { user } = useAuth();
  const { telemetry, isConnected } = useSensor();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Top Header Card */}
      <View style={[styles.headerCard, SHADOWS.card]}>
        <View style={styles.headerRow}>
          <View>
            <View style={styles.badgeRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.badgeText}>FARM-AS-A-SERVICE (FAAS)</Text>
            </View>
            <Text style={styles.greetingTitle}>
              Xin chào, {user?.fullName || 'Khách Quý'} 👋
            </Text>
            <Text style={styles.greetingSub}>
              Hôm nay nấm của bạn đang phát triển rất tốt!
            </Text>
          </View>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'M'}
            </Text>
          </View>
        </View>
      </View>

      {/* Vi Khí Hậu Thời Gian Thực (Live IoT Telemetry) */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Vi Khí Hậu Buồng Nuôi RM-01</Text>
        <View style={styles.realtimeTag}>
          <View style={[styles.realtimeDot, { backgroundColor: isConnected ? COLORS.success : COLORS.warning }]} />
          <Text style={styles.realtimeText}>{isConnected ? 'Trực Tiếp' : 'Đồng Bộ'}</Text>
        </View>
      </View>

      <View style={styles.telemetryGrid}>
        {/* Nhiệt độ */}
        <View style={[styles.telemetryBox, SHADOWS.small]}>
          <Text style={styles.telemetryLabel}>Nhiệt Độ</Text>
          <Text style={styles.telemetryValue}>{telemetry.temp}°C</Text>
          <Text style={styles.telemetryTarget}>Chuẩn: 22 - 26°C</Text>
        </View>

        {/* Độ ẩm */}
        <View style={[styles.telemetryBox, SHADOWS.small]}>
          <Text style={styles.telemetryLabel}>Độ Ẩm Không Khí</Text>
          <Text style={[styles.telemetryValue, { color: COLORS.copper }]}>{telemetry.humidity}%</Text>
          <Text style={styles.telemetryTarget}>Chuẩn: 85 - 95%</Text>
        </View>

        {/* Nồng độ CO2 */}
        <View style={[styles.telemetryBox, SHADOWS.small]}>
          <Text style={styles.telemetryLabel}>Khí CO2</Text>
          <Text style={styles.telemetryValue}>{telemetry.co2} ppm</Text>
          <Text style={styles.telemetryTarget}>Dưới 1000 ppm</Text>
        </View>

        {/* Ánh sáng Lux */}
        <View style={[styles.telemetryBox, SHADOWS.small]}>
          <Text style={styles.telemetryLabel}>Ánh Sáng Sinh Học</Text>
          <Text style={styles.telemetryValue}>{telemetry.lightLux} lux</Text>
          <Text style={styles.telemetryTarget}>Chu kỳ 12h/ngày</Text>
        </View>
      </View>

      {/* Camera Live Stream 4K Preview Box */}
      <View style={[styles.streamCard, SHADOWS.medium]}>
        <View style={styles.streamImageContainer}>
          <View style={styles.streamHeader}>
            <View style={styles.streamBadge}>
              <View style={styles.streamLiveDot} />
              <Text style={styles.streamLiveText}>LIVE 4K STREAM</Text>
            </View>
            <View style={styles.streamRoomPill}>
              <Text style={styles.streamRoomText}>Buồng ISO Class 5</Text>
            </View>
          </View>
          
          <View style={styles.streamCenterBox}>
            <Text style={styles.streamMushroomName}>Nấm Bào Ngư Xám &amp; Linh Chi Đỏ</Text>
            <Text style={styles.streamSub}>Khay đang nuôi: RM01-R01-S02-04</Text>
          </View>

          <View style={styles.streamFooter}>
            <Text style={styles.streamFooterText}>VietGAP • Không Dư Lượng • 24/7</Text>
            <Pressable style={styles.refreshStreamBtn} onPress={() => onNavigateTab(1)}>
              <Text style={styles.refreshStreamText}>Xem Chi Tiết Khay →</Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* AI Trợ Lý & Khuyến Nghị Sinh Trưởng */}
      <View style={[styles.insightCard, SHADOWS.small]}>
        <View style={styles.insightHeader}>
          <Text style={styles.insightIcon}>✨</Text>
          <Text style={styles.insightTitle}>Nhận Định AI Nông Nghiệp T-SQL</Text>
        </View>
        <Text style={styles.insightContent}>
          Vi khí hậu buồng nuôi đạt độ ổn định 99.4% trong 72 giờ qua. Dự kiến khay nấm của bạn sẽ đạt độ nở tối ưu và thu hoạch sau 3 ngày tới!
        </Text>
      </View>

      {/* Lối tắt thao tác nhanh */}
      <Text style={styles.sectionTitle}>Thao Tác Nhanh</Text>
      <View style={styles.actionRow}>
        <Pressable style={[styles.actionBtn, SHADOWS.small]} onPress={() => onNavigateTab(2)}>
          <Text style={styles.actionIcon}>🍄</Text>
          <Text style={styles.actionLabel}>Thuê Khay</Text>
        </Pressable>

        <Pressable style={[styles.actionBtn, SHADOWS.small]} onPress={() => onNavigateTab(3)}>
          <Text style={styles.actionIcon}>📷</Text>
          <Text style={styles.actionLabel}>Quét QR</Text>
        </Pressable>

        <Pressable style={[styles.actionBtn, SHADOWS.small]} onPress={() => onNavigateTab(1)}>
          <Text style={styles.actionIcon}>📦</Text>
          <Text style={styles.actionLabel}>Khay Của Tôi</Text>
        </Pressable>

        <Pressable style={[styles.actionBtn, SHADOWS.small]} onPress={() => onNavigateTab(4)}>
          <Text style={styles.actionIcon}>👤</Text>
          <Text style={styles.actionLabel}>Hồ Sơ</Text>
        </Pressable>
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
    paddingBottom: 32,
  },
  headerCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
    marginRight: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.copper,
    letterSpacing: 0.5,
  },
  greetingTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  greetingSub: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.copperLight,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.copperLight,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginVertical: 8,
  },
  realtimeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardCream,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  realtimeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  realtimeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  telemetryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  telemetryBox: {
    width: '48%',
    backgroundColor: COLORS.cardWhite,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  telemetryLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  telemetryValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  telemetryTarget: {
    fontSize: 10,
    color: COLORS.success,
    fontWeight: '600',
  },
  streamCard: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
  },
  streamImageContainer: {
    padding: 16,
    minHeight: 180,
    justifyContent: 'space-between',
  },
  streamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streamBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  streamLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
    marginRight: 6,
  },
  streamLiveText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  streamRoomPill: {
    backgroundColor: 'rgba(194, 142, 88, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.copper,
  },
  streamRoomText: {
    color: COLORS.copperLight,
    fontSize: 10,
    fontWeight: '700',
  },
  streamCenterBox: {
    marginVertical: 20,
  },
  streamMushroomName: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
  },
  streamSub: {
    color: '#D4C4B5',
    fontSize: 12,
  },
  streamFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    paddingTop: 10,
  },
  streamFooterText: {
    color: '#A89787',
    fontSize: 10,
    fontWeight: '600',
  },
  refreshStreamBtn: {
    backgroundColor: COLORS.copper,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  refreshStreamText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
  },
  insightCard: {
    backgroundColor: '#FFFDF9',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8DCCE',
    marginBottom: 20,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  insightIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  insightTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.copperDark,
  },
  insightContent: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtn: {
    width: '23%',
    backgroundColor: COLORS.cardWhite,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderCream,
  },
  actionIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  actionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});
