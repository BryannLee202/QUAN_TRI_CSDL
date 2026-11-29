import 'dart:convert';
import 'dart:io';
import '../models/mushroom_tray_model.dart';

class CustomerFarmService {
  final String baseUrl;

  CustomerFarmService({this.baseUrl = 'http://localhost:5000/api'});

  /// Lấy danh sách khay nấm đang thuê của khách hàng (Đồng bộ trực tiếp với Backend SQL Server + Fallback offline)
  Future<List<MushroomTrayRental>> fetchCustomerTrays() async {
    try {
      final client = HttpClient()..connectionTimeout = const Duration(seconds: 3);
      final req = await client.getUrl(Uri.parse('$baseUrl/operator/trays'));
      final res = await req.close();
      if (res.statusCode == 200) {
        final body = await res.transform(utf8.decoder).join();
        final decoded = jsonDecode(body);
        final List<dynamic> list = decoded is List ? decoded : (decoded['data'] ?? []);
        if (list.isNotEmpty) {
          return list.take(10).map((item) {
            final statusStr = (item['status'] ?? 'GROWING').toString().toUpperCase();
            final stage = statusStr == 'HARVEST_READY'
                ? TrayGrowthStage.readyToHarvest
                : statusStr == 'PLANTED'
                    ? TrayGrowthStage.inoculation
                    : TrayGrowthStage.growing;
            return MushroomTrayRental(
              trayId: (item['trayId'] ?? 101).toString(),
              trayCode: (item['trayCode'] ?? 'TRAY-RM01-R01-001').toString(),
              roomCode: (item['roomCode'] ?? 'RM01').toString(),
              mushroomSpecies: (item['speciesName'] ?? 'Nấm bào ngư xám').toString(),
              stage: stage,
              growthProgressPercent: stage == TrayGrowthStage.readyToHarvest ? 98 : 78,
              daysRemaining: stage == TrayGrowthStage.readyToHarvest ? 0 : 3,
              harvestRequested: false,
              cameraPreviewLabel: 'Cam Buồng ${item['roomCode'] ?? 'RM01'} • Live 4K',
              climate: ClimateSnapshot(
                temperatureC: double.tryParse((item['temperature'] ?? 24.2).toString()) ?? 24.2,
                humidityPercent: double.tryParse((item['humidity'] ?? 86.0).toString()) ?? 86.0,
                co2Ppm: int.tryParse((item['co2Level'] ?? 750).toString()) ?? 750,
                updatedAtLabel: 'Vừa đồng bộ CSDL',
              ),
            );
          }).toList();
        }
      }
    } catch (_) {
      // Chuyển sang dữ liệu mẫu dự phòng khi chạy độc lập không bật server
    }

    return const [
      MushroomTrayRental(
        trayId: '101',
        trayCode: 'TRAY-RM01-R01-001',
        roomCode: 'RM01',
        mushroomSpecies: 'Nấm bào ngư xám',
        stage: TrayGrowthStage.readyToHarvest,
        growthProgressPercent: 96,
        daysRemaining: 0,
        harvestRequested: false,
        cameraPreviewLabel: 'Cam Buồng RM01 • Đợt sáng 29/11',
        climate: ClimateSnapshot(
          temperatureC: 24.2,
          humidityPercent: 85.0,
          co2Ppm: 780,
          updatedAtLabel: '2 phút trước',
        ),
      ),
      MushroomTrayRental(
        trayId: '102',
        trayCode: 'TRAY-RM01-R01-002',
        roomCode: 'RM01',
        mushroomSpecies: 'Nấm bào ngư xám',
        stage: TrayGrowthStage.growing,
        growthProgressPercent: 72,
        daysRemaining: 2,
        harvestRequested: false,
        cameraPreviewLabel: 'Cam Buồng RM01 • Đợt sáng 29/11',
        climate: ClimateSnapshot(
          temperatureC: 28.8,
          humidityPercent: 82.5,
          co2Ppm: 940,
          updatedAtLabel: '1 phút trước',
        ),
      ),
      MushroomTrayRental(
        trayId: '205',
        trayCode: 'TRAY-RM02-R02-005',
        roomCode: 'RM02',
        mushroomSpecies: 'Nấm linh chi đỏ',
        stage: TrayGrowthStage.pinning,
        growthProgressPercent: 45,
        daysRemaining: 6,
        harvestRequested: false,
        cameraPreviewLabel: 'Cam Buồng RM02 • Timelapse ngày 7',
        climate: ClimateSnapshot(
          temperatureC: 25.0,
          humidityPercent: 86.0,
          co2Ppm: 690,
          updatedAtLabel: '4 phút trước',
        ),
      ),
    ];
  }

  /// Lấy danh sách thông báo & cảnh báo dành cho khách hàng (Đồng bộ Backend /api/operator/alerts)
  Future<List<CustomerAlertItem>> fetchCustomerAlerts() async {
    try {
      final client = HttpClient()..connectionTimeout = const Duration(seconds: 3);
      final req = await client.getUrl(Uri.parse('$baseUrl/operator/alerts'));
      final res = await req.close();
      if (res.statusCode == 200) {
        final body = await res.transform(utf8.decoder).join();
        final decoded = jsonDecode(body);
        final List<dynamic> list = decoded is List ? decoded : (decoded['data'] ?? []);
        if (list.isNotEmpty) {
          return list.take(10).map((a) {
            final severity = (a['severity'] ?? 'WARNING').toString().toUpperCase();
            return CustomerAlertItem(
              id: (a['alertId'] ?? 'al-1').toString(),
              title: (a['alertType'] ?? 'Cảnh báo vi khí hậu buồng nuôi').toString(),
              detail: (a['message'] ?? 'Hệ thống điều khiển tự động đang cân bằng lại vi khí hậu.').toString(),
              timeLabel: 'Đồng bộ từ CSDL',
              isUrgent: severity == 'CRITICAL' || severity == 'HIGH',
              isRead: (a['isResolved'] ?? false) == true,
            );
          }).toList();
        }
      }
    } catch (_) {}

    return const [
      CustomerAlertItem(
        id: 'al-1',
        title: 'Nhiệt độ buồng RM01 nhỉnh nhẹ (28.8°C)',
        detail: 'Khay TRAY-RM01-R01-002 đang ở giai đoạn phát triển, hệ thống phun sương đang cân bằng lại.',
        timeLabel: '5 phút trước',
        isUrgent: true,
        isRead: false,
      ),
      CustomerAlertItem(
        id: 'al-2',
        title: 'Khay TRAY-RM01-R01-001 đã sẵn sàng thu hoạch',
        detail: 'Tai nấm đạt kích thước chuẩn, bạn có thể gửi yêu cầu thu hoạch ngay trên ứng dụng.',
        timeLabel: '30 phút trước',
        isUrgent: false,
        isRead: false,
      ),
      CustomerAlertItem(
        id: 'al-3',
        title: 'Hoàn tất cập nhật ảnh timelapse định kỳ',
        detail: 'Đã lưu khung hình theo dõi sinh trưởng của khay TRAY-RM02-R02-005.',
        timeLabel: '2 giờ trước',
        isUrgent: false,
        isRead: true,
      ),
    ];
  }
}
