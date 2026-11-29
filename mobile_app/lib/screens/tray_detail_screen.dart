import 'package:flutter/material.dart';
import '../core/responsive/screen_metrics.dart';
import '../core/theme/customer_theme.dart';
import '../models/mushroom_tray_model.dart';

class TrayDetailScreen extends StatefulWidget {
  final MushroomTrayRental tray;
  final VoidCallback onRequestHarvest;

  const TrayDetailScreen({
    super.key,
    required this.tray,
    required this.onRequestHarvest,
  });

  @override
  State<TrayDetailScreen> createState() => _TrayDetailScreenState();
}

class _TrayDetailScreenState extends State<TrayDetailScreen> {
  double _timelapseDay = 7;
  late bool _harvestSent;

  @override
  void initState() {
    super.initState();
    _harvestSent = widget.tray.harvestRequested;
  }

  void _handleHarvestClick() {
    if (_harvestSent) return;
    setState(() => _harvestSent = true);
    widget.onRequestHarvest();
  }

  @override
  Widget build(BuildContext context) {
    final m = ScreenMetrics.of(context);
    final tray = widget.tray;
    final c = tray.climate;

    return Scaffold(
      appBar: AppBar(
        title: Text(
          tray.trayCode,
          style: TextStyle(
            fontSize: m.fontSize(17),
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
      body: SafeArea(
        child: ListView(
          padding: EdgeInsets.all(m.horizontalPadding),
          children: [
            _buildCameraTimelapseCard(m, tray),
            SizedBox(height: m.itemSpacing + 2),
            _buildClimateGrid(m, c),
            SizedBox(height: m.itemSpacing + 2),
            _buildGrowthInfoCard(m, tray),
            SizedBox(height: m.itemSpacing + 6),
            SizedBox(
              width: double.infinity,
              height: m.minTouchTarget + 4,
              child: FilledButton.icon(
                onPressed: _harvestSent ? null : _handleHarvestClick,
                icon: Icon(
                  _harvestSent
                      ? Icons.check_circle
                      : Icons.agriculture_outlined,
                ),
                label: Text(
                  _harvestSent
                      ? 'Đã gửi yêu cầu thu hoạch'
                      : 'Xác nhận đặt thu hoạch khay này',
                  style: TextStyle(
                    fontSize: m.fontSize(14.5),
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCameraTimelapseCard(ScreenMetrics m, MushroomTrayRental tray) {
    return Card(
      child: Padding(
        padding: EdgeInsets.all(m.itemSpacing + 2),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Camera & Timelapse sinh trưởng',
                  style: TextStyle(
                    fontSize: m.fontSize(15),
                    fontWeight: FontWeight.w700,
                    color: CustomerColors.textPrimary,
                  ),
                ),
                Text(
                  'Ngày ${_timelapseDay.round()}',
                  style: TextStyle(
                    fontSize: m.fontSize(13),
                    fontWeight: FontWeight.w600,
                    color: CustomerColors.primaryGreen,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            AspectRatio(
              aspectRatio: 16 / 9,
              child: Container(
                width: double.infinity,
                decoration: BoxDecoration(
                  color: const Color(0xFF142218),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(
                      Icons.videocam_outlined,
                      color: Colors.white70,
                      size: 36,
                    ),
                    const SizedBox(height: 6),
                    Text(
                      tray.cameraPreviewLabel,
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: m.fontSize(13),
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'Mốc tua nhanh: Ngày ${_timelapseDay.round()} • Tiến độ ${tray.growthProgressPercent}%',
                      style: TextStyle(
                        color: Colors.white70,
                        fontSize: m.fontSize(11.5),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 8),
            Slider(
              value: _timelapseDay,
              min: 1,
              max: 14,
              divisions: 13,
              label: 'Ngày ${_timelapseDay.round()}',
              onChanged: (val) => setState(() => _timelapseDay = val),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildClimateGrid(ScreenMetrics m, ClimateSnapshot c) {
    final cols = m.sizeClass == DeviceSizeClass.compact ? 1 : 3;
    final items = [
      _ClimateTileData(
        label: 'Nhiệt độ',
        value: '${c.temperatureC.toStringAsFixed(1)}°C',
        hint: 'Chuẩn: 20°C – 28°C',
        isAlert: !c.isTemperatureHealthy,
        icon: Icons.thermostat,
      ),
      _ClimateTileData(
        label: 'Độ ẩm',
        value: '${c.humidityPercent.toStringAsFixed(0)}%',
        hint: 'Chuẩn: 75% – 92%',
        isAlert: !c.isHumidityHealthy,
        icon: Icons.water_drop_outlined,
      ),
      _ClimateTileData(
        label: 'Nồng độ CO2',
        value: '${c.co2Ppm} ppm',
        hint: 'Cập nhật: ${c.updatedAtLabel}',
        isAlert: false,
        icon: Icons.air,
      ),
    ];

    if (cols == 1) {
      return Column(
        children: items
            .map(
              (item) => Padding(
                padding: EdgeInsets.only(bottom: m.itemSpacing),
                child: _buildSingleClimateCard(m, item),
              ),
            )
            .toList(),
      );
    }

    return Row(
      children: items
          .map(
            (item) => Expanded(
              child: Padding(
                padding: EdgeInsets.symmetric(horizontal: m.itemSpacing / 3),
                child: _buildSingleClimateCard(m, item),
              ),
            ),
          )
          .toList(),
    );
  }

  Widget _buildSingleClimateCard(ScreenMetrics m, _ClimateTileData item) {
    final color =
        item.isAlert ? CustomerColors.dangerRed : CustomerColors.primaryGreen;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(item.icon, size: 18, color: color),
                const SizedBox(width: 6),
                Expanded(
                  child: Text(
                    item.label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: m.fontSize(12),
                      color: CustomerColors.textSecondary,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              item.value,
              style: TextStyle(
                fontSize: m.fontSize(16),
                fontWeight: FontWeight.w700,
                color: color,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              item.hint,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: m.fontSize(11),
                color: CustomerColors.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildGrowthInfoCard(ScreenMetrics m, MushroomTrayRental tray) {
    return Card(
      child: Padding(
        padding: EdgeInsets.all(m.itemSpacing + 2),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Thông tin sinh trưởng & hợp đồng thuê',
              style: TextStyle(
                fontSize: m.fontSize(15),
                fontWeight: FontWeight.w700,
                color: CustomerColors.textPrimary,
              ),
            ),
            const SizedBox(height: 10),
            _infoRow(m, 'Giống nấm', tray.mushroomSpecies),
            _infoRow(m, 'Buồng nuôi', tray.roomCode),
            _infoRow(m, 'Giai đoạn hiện tại', tray.stage.label),
            _infoRow(
              m,
              'Dự kiến thu hoạch',
              tray.daysRemaining == 0
                  ? 'Hôm nay (đã đạt chuẩn)'
                  : 'Khoảng ${tray.daysRemaining} ngày nữa',
            ),
          ],
        ),
      ),
    );
  }

  Widget _infoRow(ScreenMetrics m, String key, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            key,
            style: TextStyle(
              fontSize: m.fontSize(13),
              color: CustomerColors.textSecondary,
            ),
          ),
          Text(
            value,
            style: TextStyle(
              fontSize: m.fontSize(13),
              fontWeight: FontWeight.w600,
              color: CustomerColors.textPrimary,
            ),
          ),
        ],
      ),
    );
  }
}

class _ClimateTileData {
  final String label;
  final String value;
  final String hint;
  final bool isAlert;
  final IconData icon;

  const _ClimateTileData({
    required this.label,
    required this.value,
    required this.hint,
    required this.isAlert,
    required this.icon,
  });
}