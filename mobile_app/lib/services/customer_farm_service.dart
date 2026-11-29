import '../models/mushroom_tray_model.dart';

class CustomerFarmService {
  /// Lay danh sach khay nam dang thue cua khach hang
  Future<List<MushroomTrayRental>> fetchCustomerTrays() async {
    await Future.delayed(const Duration(milliseconds: 250));
    return const [
      MushroomTrayRental(
        trayId: 'tray-101',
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
        trayId: 'tray-102',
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
        trayId: 'tray-205',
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

  /// Lay danh sach thong bao & canh bao danh cho khach hang
  Future<List<CustomerAlertItem>> fetchCustomerAlerts() async {
    await Future.delayed(const Duration(milliseconds: 200));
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