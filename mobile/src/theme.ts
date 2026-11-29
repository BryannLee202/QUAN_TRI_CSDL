/**
 * mobile/src/theme.ts
 * Bảng màu và kiểu dáng thương hiệu MushroomCloud (Farm-as-a-Service)
 * Đồng bộ 100% với phiên bản Web
 */

export const COLORS = {
  // Tông màu Cà phê - Đồng chủ đạo
  primary: '#24170E',
  primaryLight: '#3D281B',
  primaryDark: '#170E08',
  
  // Tông màu Đồng ấm & Nâu đất
  copper: '#C28E58',
  copperLight: '#E2BA78',
  copperDark: '#9C6F3D',
  
  // Tông nền Kem tự nhiên
  bgCream: '#FBF8F4',
  cardCream: '#FAF5EE',
  cardWhite: '#FFFFFF',
  borderCream: '#DECFC0',
  borderLight: '#EAE1D3',
  
  // Tông chữ
  textPrimary: '#24170E',
  textSecondary: '#6E4B33',
  textMuted: '#8C6C53',
  textWhite: '#FFFFFF',
  
  // Tông màu trạng thái
  success: '#10B981',
  successBg: '#D1FAE5',
  warning: '#F59E0B',
  warningBg: '#FEF3C7',
  danger: '#EF4444',
  dangerBg: '#FEE2E2',
  info: '#3B82F6',
  infoBg: '#DBEAFE',
};

export const SHADOWS = {
  small: {
    shadowColor: '#24170E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: '#24170E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  card: {
    shadowColor: '#24170E',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
};
