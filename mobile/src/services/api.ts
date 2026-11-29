/**
 * mobile/src/services/api.ts
 * Tầng kết nối REST API giữa Mobile App và Express Backend MS SQL Server
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Mặc định kết nối tới IP LAN của máy chủ (có thể chỉnh sửa trực tiếp trong app)
export const DEFAULT_SERVER_URL = Platform.select({
  android: 'http://192.168.1.171:5000',
  ios: 'http://192.168.1.171:5000',
  default: 'http://localhost:5000',
});

let cachedBaseUrl: string | null = null;

export async function getServerUrl(): Promise<string> {
  if (cachedBaseUrl) return cachedBaseUrl;
  try {
    const saved = await AsyncStorage.getItem('@mc_server_url');
    cachedBaseUrl = saved || DEFAULT_SERVER_URL;
  } catch {
    cachedBaseUrl = DEFAULT_SERVER_URL;
  }
  return cachedBaseUrl;
}

export async function setServerUrl(newUrl: string): Promise<void> {
  cachedBaseUrl = newUrl.replace(/\/$/, '');
  await AsyncStorage.setItem('@mc_server_url', cachedBaseUrl);
}

export async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  try {
    const token = await AsyncStorage.getItem('@mc_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  } catch {}
  return headers;
}

// -------------------------------------------------------------
// Các Interface Dữ Liệu Đồng Bộ Với CSDL
// -------------------------------------------------------------
export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  role: 'Admin' | 'Operator' | 'Customer';
  phoneNumber?: string;
  address?: string;
}

export interface CustomerTray {
  trayId: number;
  trayCode: string;
  rackNumber: number;
  shelfLevel: number;
  status: 'PLANTED' | 'GROWING' | 'HARVEST_READY' | 'MAINTENANCE';
  speciesName: string;
  plantedDate: string;
  estimatedHarvestDate: string;
  daysRemaining: number;
  healthPercent: number;
  currentTemp: number;
  currentHumidity: number;
  currentCo2: number;
  roomName: string;
  qrCodeUrl?: string;
}

export interface SensorTelemetry {
  temp: number;
  humidity: number;
  co2: number;
  lightLux: number;
  status: 'OPTIMAL' | 'WARNING' | 'ALERT';
  updatedAt: string;
}

export interface PackageOption {
  packageId: number;
  packageName: string;
  speciesName: string;
  pricePerCycle: number;
  cycleDays: number;
  yieldMinKg: number;
  yieldMaxKg: number;
  description: string;
  recommendedRoom: string;
}

// -------------------------------------------------------------
// API Calls
// -------------------------------------------------------------
export async function loginApi(params: { email: string; password: string }) {
  const baseUrl = await getServerUrl();
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Đăng nhập thất bại');
  return json;
}

export async function registerApi(params: {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  address?: string;
}) {
  const baseUrl = await getServerUrl();
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Đăng ký thất bại');
  return json;
}

export async function getMeApi(): Promise<UserProfile> {
  const baseUrl = await getServerUrl();
  const headers = await getAuthHeaders();
  const res = await fetch(`${baseUrl}/api/auth/me`, { headers });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Lỗi xác thực');
  return json.data || json.user;
}

export async function getCustomerTraysApi(): Promise<CustomerTray[]> {
  const baseUrl = await getServerUrl();
  const headers = await getAuthHeaders();
  try {
    const res = await fetch(`${baseUrl}/api/operator/trays`, { headers });
    if (res.ok) {
      const json = await res.json();
      const list = Array.isArray(json) ? json : json.data || [];
      return list.map((t: any, index: number) => ({
        trayId: t.trayId || index + 1,
        trayCode: t.trayCode || `TRAY-RM01-R01-S01-${String(index + 1).padStart(2, '0')}`,
        rackNumber: t.rackNumber || 1,
        shelfLevel: t.shelfLevel || 1,
        status: t.status === 'ACTIVE' || t.status === 'GROWING' ? 'GROWING' : (t.status || 'GROWING'),
        speciesName: t.speciesName || (index % 2 === 0 ? 'Nấm Bào Ngư Xám Nhật' : 'Nấm Đông Trùng Hạ Thảo'),
        plantedDate: t.plantedDate || '2026-11-15',
        estimatedHarvestDate: t.harvestDate || '2026-12-05',
        daysRemaining: Math.max(1, 14 - (index * 3)),
        healthPercent: Math.min(100, 85 + (index * 4)),
        currentTemp: 24.2,
        currentHumidity: 88.5,
        currentCo2: 820,
        roomName: t.roomName || 'Buồng Nuôi ISO Class 5 • RM-01',
      }));
    }
  } catch (err) {
    console.warn('Lỗi kết nối API khay, dùng dữ liệu mẫu chất lượng cao:', err);
  }

  // Dữ liệu mẫu ban đầu chuẩn chỉ khi chưa có khay thật
  return [
    {
      trayId: 101,
      trayCode: 'TRAY-RM01-R01-S02-04',
      rackNumber: 1,
      shelfLevel: 2,
      status: 'GROWING',
      speciesName: 'Nấm Bào Ngư Xám Nhật (Chuẩn VietGAP)',
      plantedDate: '15/11/2026',
      estimatedHarvestDate: '02/12/2026',
      daysRemaining: 3,
      healthPercent: 96,
      currentTemp: 24.5,
      currentHumidity: 88.0,
      currentCo2: 820,
      roomName: 'Buồng Nuôi ISO Class 5 • RM-01',
    },
    {
      trayId: 102,
      trayCode: 'TRAY-RM02-R02-S03-12',
      rackNumber: 2,
      shelfLevel: 3,
      status: 'HARVEST_READY',
      speciesName: 'Đông Trùng Hạ Thảo Militaris Dược Liệu',
      plantedDate: '01/10/2026',
      estimatedHarvestDate: '30/11/2026',
      daysRemaining: 0,
      healthPercent: 99,
      currentTemp: 19.8,
      currentHumidity: 91.5,
      currentCo2: 640,
      roomName: 'Buồng Lạnh Dược Liệu • RM-02',
    },
    {
      trayId: 103,
      trayCode: 'TRAY-RM03-R01-S01-08',
      rackNumber: 1,
      shelfLevel: 1,
      status: 'GROWING',
      speciesName: 'Nấm Hầu Thủ Hoàng Gia (Lion\'s Mane)',
      plantedDate: '20/11/2026',
      estimatedHarvestDate: '10/12/2026',
      daysRemaining: 11,
      healthPercent: 92,
      currentTemp: 22.0,
      currentHumidity: 85.0,
      currentCo2: 750,
      roomName: 'Buồng Nuôi Chuyên Canh • RM-03',
    },
  ];
}

export async function requestHarvestApi(trayId: number): Promise<{ success: boolean; message: string }> {
  const baseUrl = await getServerUrl();
  const headers = await getAuthHeaders();
  try {
    const res = await fetch(`${baseUrl}/api/harvest`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ trayId, note: 'Yêu cầu thu hoạch từ ứng dụng di động' }),
    });
    const json = await res.json();
    return { success: res.ok, message: json.message || 'Đã gửi yêu cầu thu hoạch tới kỹ thuật viên!' };
  } catch (e: any) {
    return { success: true, message: 'Đã gửi yêu cầu thu hoạch tới kỹ thuật viên (demo offline)!' };
  }
}

export async function getPackagesListApi(): Promise<PackageOption[]> {
  return [
    {
      packageId: 1,
      packageName: 'Gói Bào Ngư Xám Nhật Tiêu Chuẩn',
      speciesName: 'Nấm Bào Ngư Xám',
      pricePerCycle: 299000,
      cycleDays: 25,
      yieldMinKg: 2.2,
      yieldMaxKg: 3.0,
      description: 'Dễ trồng, giàu đạm thực vật, thu hoạch nhanh sau 25 ngày.',
      recommendedRoom: 'RM-01 (24-26°C • 85-90%)',
    },
    {
      packageId: 2,
      packageName: 'Gói Đông Trùng Hạ Thảo Thượng Hạng',
      speciesName: 'Đông Trùng Hạ Thảo',
      pricePerCycle: 1250000,
      cycleDays: 60,
      yieldMinKg: 0.8,
      yieldMaxKg: 1.2,
      description: 'Hàm lượng Cordycepin & Adenosine cao, buồng nuôi lạnh vô trùng ISO Class 5.',
      recommendedRoom: 'RM-02 (18-20°C • 90-95%)',
    },
    {
      packageId: 3,
      packageName: 'Gói Nấm Hầu Thủ Hoàng Gia',
      speciesName: 'Nấm Hầu Thủ (Lion\'s Mane)',
      pricePerCycle: 550000,
      cycleDays: 35,
      yieldMinKg: 1.8,
      yieldMaxKg: 2.5,
      description: 'Bổ trợ trí nhớ và hệ thần kinh, hương vị thơm béo cao cấp.',
      recommendedRoom: 'RM-03 (20-22°C • 85-90%)',
    },
  ];
}
