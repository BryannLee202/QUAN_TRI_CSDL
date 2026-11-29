enum TrayGrowthStage {
  inoculation('Ủ tơ / Cấy giống'),
  pinning('Ra quả thể non'),
  growing('Đang phát triển'),
  readyToHarvest('Sẵn sàng thu hoạch');

  final String label;
  const TrayGrowthStage(this.label);
}

class ClimateSnapshot {
  final double temperatureC;
  final double humidityPercent;
  final int co2Ppm;
  final String updatedAtLabel;

  const ClimateSnapshot({
    required this.temperatureC,
    required this.humidityPercent,
    required this.co2Ppm,
    required this.updatedAtLabel,
  });

  bool get isTemperatureHealthy => temperatureC >= 20 && temperatureC <= 28;
  bool get isHumidityHealthy => humidityPercent >= 75 && humidityPercent <= 92;
  bool get hasEnvironmentAlert => !isTemperatureHealthy || !isHumidityHealthy;
}

class MushroomTrayRental {
  final String trayId;
  final String trayCode;
  final String roomCode;
  final String mushroomSpecies;
  final TrayGrowthStage stage;
  final int growthProgressPercent;
  final int daysRemaining;
  final bool harvestRequested;
  final String cameraPreviewLabel;
  final ClimateSnapshot climate;

  const MushroomTrayRental({
    required this.trayId,
    required this.trayCode,
    required this.roomCode,
    required this.mushroomSpecies,
    required this.stage,
    required this.growthProgressPercent,
    required this.daysRemaining,
    required this.harvestRequested,
    required this.cameraPreviewLabel,
    required this.climate,
  });

  MushroomTrayRental copyWith({
    TrayGrowthStage? stage,
    int? growthProgressPercent,
    int? daysRemaining,
    bool? harvestRequested,
    ClimateSnapshot? climate,
  }) {
    return MushroomTrayRental(
      trayId: trayId,
      trayCode: trayCode,
      roomCode: roomCode,
      mushroomSpecies: mushroomSpecies,
      stage: stage ?? this.stage,
      growthProgressPercent: growthProgressPercent ?? this.growthProgressPercent,
      daysRemaining: daysRemaining ?? this.daysRemaining,
      harvestRequested: harvestRequested ?? this.harvestRequested,
      cameraPreviewLabel: cameraPreviewLabel,
      climate: climate ?? this.climate,
    );
  }
}

class CustomerAlertItem {
  final String id;
  final String title;
  final String detail;
  final String timeLabel;
  final bool isUrgent;
  final bool isRead;

  const CustomerAlertItem({
    required this.id,
    required this.title,
    required this.detail,
    required this.timeLabel,
    required this.isUrgent,
    required this.isRead,
  });

  CustomerAlertItem copyWith({bool? isRead}) {
    return CustomerAlertItem(
      id: id,
      title: title,
      detail: detail,
      timeLabel: timeLabel,
      isUrgent: isUrgent,
      isRead: isRead ?? this.isRead,
    );
  }
}