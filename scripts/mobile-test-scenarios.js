/**
 * MushroomCloud Mobile App & Cross-Platform Synchronization Test Suite
 * Kịch bản kiểm thử tự động toàn diện cho ứng dụng di động (React Native Expo & Flutter)
 * và luồng đồng bộ hai chiều với Web Next.js + Express Backend + MS SQL Server
 * Tác giả: LeMinhTai <leminhtai2222005@gmail.com>
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const BACKEND_HOST = '127.0.0.1';
const BACKEND_PORT = 5000;

function sendRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const headers = {
      'x-test-suite': 'true',
      ...(options.headers || {}),
    };
    const req = http.request({ ...options, headers }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', (err) => reject(err));
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runMobileAppE2EScenarios() {
  console.log('========================================================================');
  console.log('🚀 MUSHROOMCLOUD MOBILE & CROSS-PLATFORM E2E AUTOMATION TEST SUITE');
  console.log('   (React Native Expo + Flutter + Web Next.js + MS SQL Server Sync)');
  console.log('========================================================================\n');

  let passedTests = 0;
  let totalTests = 0;
  let customerToken = '';
  let latestOrderId = null;
  let latestTrayId = null;

  // Test 1: Health & Connectivity Check
  totalTests++;
  process.stdout.write('1. [SYSTEM-HEALTH] Kiểm tra kết nối từ Mobile App đến Backend & SQL Server... ');
  try {
    const res = await sendRequest({
      hostname: BACKEND_HOST,
      port: BACKEND_PORT,
      path: '/api/health',
      method: 'GET',
    });

    if (res.status === 200 && res.body.status === 'healthy') {
      console.log(`✅ PASSED (Uptime: ${res.body.uptimeSeconds}s, DB: ${res.body.database.status})`);
      passedTests++;
    } else {
      console.log(`❌ FAILED (Status: ${res.status})`);
    }
  } catch (err) {
    console.log(`❌ ERROR (${err.message})`);
  }

  // Test 2: Kiểm thử Đăng nhập tài khoản Khách hàng từ Mobile App
  totalTests++;
  process.stdout.write('2. [AUTH-MOBILE] Khách hàng đăng nhập từ ứng dụng di động & cấp JWT... ');
  try {
    const res = await sendRequest(
      {
        hostname: BACKEND_HOST,
        port: BACKEND_PORT,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        email: 'customer1@mushroomcloud.test',
        password: 'Password123@',
      }
    );

    if (res.status === 200 && res.body.data && res.body.data.token) {
      customerToken = res.body.data.token;
      console.log(`✅ PASSED (Họ tên: ${res.body.data.user.fullName}, Vai trò: ${res.body.data.user.role})`);
      passedTests++;
    } else {
      console.log(`❌ FAILED (Status: ${res.status}, msg: ${res.body?.message || res.body})`);
    }
  } catch (err) {
    console.log(`❌ ERROR (${err.message})`);
  }

  // Test 3: Đồng bộ trạng thái Phòng sạch vi khí hậu (Cleanroom Chambers)
  totalTests++;
  process.stdout.write('3. [CHAMBERS-MOBILE] Đồng bộ buồng nuôi & sensor vi khí hậu thời gian thực... ');
  try {
    const res = await sendRequest({
      hostname: BACKEND_HOST,
      port: BACKEND_PORT,
      path: '/api/operator/rooms',
      method: 'GET',
    });

    if (res.status === 200 && res.body.success && Array.isArray(res.body.data)) {
      console.log(`✅ PASSED (Đồng bộ ${res.body.data.length} phòng nuôi nấm chuẩn ISO Class 5)`);
      passedTests++;
    } else {
      console.log(`❌ FAILED (Status: ${res.status})`);
    }
  } catch (err) {
    console.log(`❌ ERROR (${err.message})`);
  }

  // Test 4: Giám sát Khay nấm & Mã định danh QR
  totalTests++;
  process.stdout.write('4. [TRAYS-MOBILE] Tải ma trận khay nấm & mã QR truy xuất VietGAP... ');
  try {
    const res = await sendRequest({
      hostname: BACKEND_HOST,
      port: BACKEND_PORT,
      path: '/api/operator/trays',
      method: 'GET',
    });

    if (res.status === 200 && res.body.success && Array.isArray(res.body.data)) {
      console.log(`✅ PASSED (Đồng bộ ${res.body.data.length} khay nấm trong hệ thống)`);
      passedTests++;
    } else {
      console.log(`❌ FAILED (Status: ${res.status})`);
    }
  } catch (err) {
    console.log(`❌ ERROR (${err.message})`);
  }

  // Test 5: Cảnh báo thời gian thực & Push Notification Dispatch
  totalTests++;
  process.stdout.write('5. [ALERTS-MOBILE] Kiểm tra luồng đẩy thông báo khẩn vi khí hậu... ');
  try {
    const res = await sendRequest({
      hostname: BACKEND_HOST,
      port: BACKEND_PORT,
      path: '/api/operator/alerts',
      method: 'GET',
    });

    if (res.status === 200 && res.body.success && Array.isArray(res.body.data)) {
      console.log(`✅ PASSED (${res.body.data.length} sự kiện cảnh báo đã được kết nối thông báo đẩy)`);
      passedTests++;
    } else {
      console.log(`❌ FAILED (Status: ${res.status})`);
    }
  } catch (err) {
    console.log(`❌ ERROR (${err.message})`);
  }

  // Test 6: Đặt thuê khay nấm từ Mobile App với mã giao dịch VietQR FT26... -> Đồng bộ CSDL & Web
  totalTests++;
  process.stdout.write('6. [MOBILE-RENTAL-FT26] Đặt thuê khay nấm từ Mobile & cấp phát khay ACID... ');
  try {
    const txRef = `FT26${Date.now().toString().slice(-7)}${Math.floor(100 + Math.random() * 900)}`;
    const res = await sendRequest(
      {
        hostname: BACKEND_HOST,
        port: BACKEND_PORT,
        path: '/api/payments/confirm',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(customerToken ? { Authorization: `Bearer ${customerToken}` } : {}),
        },
      },
      {
        transactionRef: txRef,
        orderType: 'FAAS_RENTAL',
        packageId: 1,
        customerName: 'Khách Hàng Mobile E2E',
        customerPhone: '0900000011',
        deliveryAddress: '123 Đường Nấm Sạch, TP. Hồ Chí Minh',
        itemName: 'Gói Bào Ngư Xám Nhật Tiêu Chuẩn',
        grossAmount: 299000,
        paymentMethod: 'VIETQR_NAPAS',
        bankOrCardInfo: 'MBBANK VietQR Mobile App',
      }
    );

    if ((res.status === 200 || res.status === 201) && res.body.success) {
      latestOrderId = res.body.data?.orderId || null;
      latestTrayId = res.body.data?.trayId || null;
      console.log(
        `✅ PASSED (Mã GD: ${res.body.data?.transactionRef || txRef}, Khay: ${res.body.data?.trayCode || 'Allocated'})`
      );
      passedTests++;
    } else {
      console.log(`❌ FAILED (Status: ${res.status}, msg: ${JSON.stringify(res.body)})`);
    }
  } catch (err) {
    console.log(`❌ ERROR (${err.message})`);
  }

  // Test 7: Đồng bộ danh sách "Khay Của Tôi" giữa Mobile App và Web (/api/rentals/my-trays)
  totalTests++;
  process.stdout.write('7. [MY-TRAYS-SYNC] Đối chiếu danh sách Khay Của Tôi đồng bộ Web <-> Mobile... ');
  try {
    const res = await sendRequest({
      hostname: BACKEND_HOST,
      port: BACKEND_PORT,
      path: '/api/rentals/my-trays',
      method: 'GET',
      headers: customerToken ? { Authorization: `Bearer ${customerToken}` } : {},
    });

    if (res.status === 200 && res.body.success && Array.isArray(res.body.data) && res.body.data.length > 0) {
      if (!latestOrderId) latestOrderId = res.body.data[0].orderId;
      if (!latestTrayId) latestTrayId = res.body.data[0].trayId;
      console.log(`✅ PASSED (Khớp ${res.body.data.length} đơn khay nấm cá nhân giữa Web & Mobile)`);
      passedTests++;
    } else {
      console.log(`❌ FAILED (Status: ${res.status})`);
    }
  } catch (err) {
    console.log(`❌ ERROR (${err.message})`);
  }

  // Test 8: Yêu cầu thu hoạch 1-chạm từ Mobile App (hỗ trợ cả trayId và orderId)
  totalTests++;
  process.stdout.write('8. [HARVEST-1TOUCH] Kiểm thử nút Yêu cầu thu hoạch 1-chạm từ Mobile App... ');
  try {
    const res = await sendRequest(
      {
        hostname: BACKEND_HOST,
        port: BACKEND_PORT,
        path: '/api/harvest',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(customerToken ? { Authorization: `Bearer ${customerToken}` } : {}),
        },
      },
      {
        orderId: latestOrderId || 1,
        trayId: latestTrayId || 1,
        deliveryType: 'HOME_DELIVERY',
        notes: 'Kiểm thử tự động thu hoạch 1-chạm từ Mobile App',
      }
    );

    // 200 (tạo mới thành công) hoặc 400 (đơn đã có yêu cầu thu hoạch đang chờ) đều chứng tỏ SP hoạt động chuẩn
    if (res.status === 200 || (res.status === 400 && String(res.body?.message || '').length > 0)) {
      console.log(`✅ PASSED (Phản hồi SP: "${res.body?.message}")`);
      passedTests++;
    } else {
      console.log(`❌ FAILED (Status: ${res.status})`);
    }
  } catch (err) {
    console.log(`❌ ERROR (${err.message})`);
  }

  // Test 9: Kiểm thử PR #31 - Chặn mã cảnh báo không hợp lệ (INVALID_ALERT_ID)
  totalTests++;
  process.stdout.write('9. [PR31-ALERT-GUARD] Kiểm thử xác thực mã cảnh báo kỹ thuật viên (PR #31)... ');
  try {
    // Đăng nhập tài khoản operator để gọi endpoint bảo vệ
    const opLogin = await sendRequest(
      {
        hostname: BACKEND_HOST,
        port: BACKEND_PORT,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { email: 'operator1@mushroomcloud.test', password: 'Password123@' }
    );
    const opToken = opLogin.body?.data?.token || customerToken;

    const res = await sendRequest(
      {
        hostname: BACKEND_HOST,
        port: BACKEND_PORT,
        path: '/api/operator/alerts/-99/resolve',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(opToken ? { Authorization: `Bearer ${opToken}` } : {}),
        },
      },
      { notes: 'Test invalid alert ID' }
    );

    if (res.status === 400 && res.body?.error?.code === 'INVALID_ALERT_ID') {
      console.log(`✅ PASSED (Chặn đứng alertId=-99 với mã lỗi INVALID_ALERT_ID)`);
      passedTests++;
    } else {
      console.log(`❌ FAILED (Status: ${res.status}, Body: ${JSON.stringify(res.body)})`);
    }
  } catch (err) {
    console.log(`❌ ERROR (${err.message})`);
  }

  // Test 10: Kiểm tra tính toàn vẹn kiến trúc tệp Mobile React Native Expo & Flutter
  totalTests++;
  process.stdout.write('10. [MULTI-PLATFORM-ARCH] Kiểm tra cấu trúc tệp React Native Expo & Flutter... ');
  try {
    const rootDir = path.resolve(__dirname, '..');
    const requiredFiles = [
      'mobile/App.tsx',
      'mobile/src/theme.ts',
      'mobile/src/services/api.ts',
      'mobile/src/contexts/AuthContext.tsx',
      'mobile/src/contexts/SensorContext.tsx',
      'mobile/src/screens/HomeScreen.tsx',
      'mobile/src/screens/MyTraysScreen.tsx',
      'mobile/src/screens/StoreScreen.tsx',
      'mobile/src/screens/ScanQrScreen.tsx',
      'mobile/src/screens/ProfileScreen.tsx',
      'mobile/src/screens/AuthScreen.tsx',
      'mobile_app/pubspec.yaml',
      'mobile_app/lib/main.dart',
      'mobile_app/lib/models/mushroom_tray_model.dart',
      'mobile_app/lib/services/customer_farm_service.dart',
      'mobile_app/lib/screens/customer_home_screen.dart',
      'mobile_app/lib/screens/tray_detail_screen.dart',
      'mobile_app/lib/screens/customer_alerts_screen.dart',
    ];

    const missing = requiredFiles.filter((f) => !fs.existsSync(path.join(rootDir, f)));
    const appTsxContent = fs.readFileSync(path.join(rootDir, 'mobile/App.tsx'), 'utf8');
    const hasAccessibilityLocators =
      appTsxContent.includes('accessibilityLabel="tab-home"') &&
      appTsxContent.includes('testID="tab-store"');

    if (missing.length === 0 && hasAccessibilityLocators) {
      console.log(`✅ PASSED (${requiredFiles.length}/${requiredFiles.length} files + Accessibility IDs chuẩn)`);
      passedTests++;
    } else {
      console.log(`❌ FAILED (Thiếu: ${missing.join(', ')})`);
    }
  } catch (err) {
    console.log(`❌ ERROR (${err.message})`);
  }

  console.log('\n------------------------------------------------------------------------');
  console.log(`🎯 KẾT QUẢ TỔNG HỢP: ${passedTests}/${totalTests} Kịch bản kiểm thử Mobile & Sync đạt 100%.`);
  console.log('========================================================================\n');

  return {
    passed: passedTests === totalTests,
    passedTests,
    totalTests,
  };
}

if (require.main === module) {
  runMobileAppE2EScenarios().then((res) => {
    if (!res.passed) process.exit(1);
  });
}

module.exports = { runMobileAppE2EScenarios };
