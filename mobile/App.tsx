import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { SensorProvider } from './src/contexts/SensorContext';
import HomeScreen from './src/screens/HomeScreen';
import MyTraysScreen from './src/screens/MyTraysScreen';
import StoreScreen from './src/screens/StoreScreen';
import ScanQrScreen from './src/screens/ScanQrScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AuthScreen from './src/screens/AuthScreen';
import { COLORS, SHADOWS } from './src/theme';

type TabIndex = 0 | 1 | 2 | 3 | 4;

const MainApp: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<TabIndex>(0);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.copper} />
        <Text style={styles.loadingText}>Đang đồng bộ nông trại MushroomCloud...</Text>
      </View>
    );
  }

  // Nếu người dùng ấn nút mở Đăng Nhập/Đăng Ký
  if (showAuthModal || !user) {
    return (
      <AuthScreen
        onSuccess={() => setShowAuthModal(false)}
        onCancel={() => {
          if (user) setShowAuthModal(false);
        }}
      />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 0:
        return <HomeScreen onNavigateTab={(tabIdx: number) => setActiveTab(tabIdx as TabIndex)} />;
      case 1:
        return <MyTraysScreen />;
      case 2:
        return <StoreScreen />;
      case 3:
        return <ScanQrScreen />;
      case 4:
        return <ProfileScreen onOpenAuth={() => setShowAuthModal(true)} />;
      default:
        return <HomeScreen onNavigateTab={(tabIdx: number) => setActiveTab(tabIdx as TabIndex)} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      {/* Vùng nội dung màn hình chính */}
      <View style={styles.contentContainer}>{renderContent()}</View>

      {/* Thanh điều hướng 5 Tabs đáy màn hình */}
      <View style={styles.bottomBar} accessibilityLabel="bottom-navigation-bar">
        <TouchableOpacity
          testID="tab-home"
          accessibilityLabel="tab-home"
          style={[styles.tabButton, activeTab === 0 && styles.tabButtonActive]}
          onPress={() => setActiveTab(0)}
          activeOpacity={0.7}
        >
          <Text style={styles.tabIcon}>🏠</Text>
          <Text style={[styles.tabLabel, activeTab === 0 && styles.tabLabelActive]}>
            Tổng Quan
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="tab-trays"
          accessibilityLabel="tab-trays"
          style={[styles.tabButton, activeTab === 1 && styles.tabButtonActive]}
          onPress={() => setActiveTab(1)}
          activeOpacity={0.7}
        >
          <Text style={styles.tabIcon}>🌱</Text>
          <Text style={[styles.tabLabel, activeTab === 1 && styles.tabLabelActive]}>
            Khay Của Tôi
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="tab-store"
          accessibilityLabel="tab-store"
          style={[styles.tabButton, styles.tabButtonSpecial, activeTab === 2 && styles.tabButtonSpecialActive]}
          onPress={() => setActiveTab(2)}
          activeOpacity={0.8}
        >
          <View style={styles.specialIconContainer}>
            <Text style={styles.specialTabIcon}>🛒</Text>
          </View>
          <Text style={[styles.tabLabel, styles.tabLabelSpecial]}>Thuê Khay</Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="tab-scan"
          accessibilityLabel="tab-scan"
          style={[styles.tabButton, activeTab === 3 && styles.tabButtonActive]}
          onPress={() => setActiveTab(3)}
          activeOpacity={0.7}
        >
          <Text style={styles.tabIcon}>🔍</Text>
          <Text style={[styles.tabLabel, activeTab === 3 && styles.tabLabelActive]}>
            VietGAP
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="tab-profile"
          accessibilityLabel="tab-profile"
          style={[styles.tabButton, activeTab === 4 && styles.tabButtonActive]}
          onPress={() => setActiveTab(4)}
          activeOpacity={0.7}
        >
          <Text style={styles.tabIcon}>⚙️</Text>
          <Text style={[styles.tabLabel, activeTab === 4 && styles.tabLabelActive]}>
            Hồ Sơ
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <SensorProvider>
        <MainApp />
      </SensorProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgCream,
    paddingTop: Platform.OS === 'android' ? 25 : 0,
  },
  contentContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.bgCream,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  bottomBar: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: COLORS.cardWhite,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderCream,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    ...SHADOWS.card,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  tabButtonActive: {
    borderTopWidth: 2,
    borderTopColor: COLORS.copper,
  },
  tabButtonSpecial: {
    marginTop: -16,
  },
  tabButtonSpecialActive: {},
  specialIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.copper,
    ...SHADOWS.medium,
  },
  specialTabIcon: {
    fontSize: 20,
  },
  tabLabelSpecial: {
    color: COLORS.copperDark,
    fontWeight: '700',
    marginTop: 2,
  },
  tabIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabLabelActive: {
    color: COLORS.copperDark,
    fontWeight: '700',
  },
});
