import 'package:flutter/material.dart';
import '../core/responsive/screen_metrics.dart';
import '../core/theme/customer_theme.dart';
import '../models/mushroom_tray_model.dart';

class TrayRentalCard extends StatelessWidget {
  final MushroomTrayRental tray;
  final VoidCallback onTap;
  final VoidCallback? onQuickHarvest;

  const TrayRentalCard({
    super.key,
    required this.tray,
    required this.onTap,
    this.onQuickHarvest,
  });

  Color _stageBadgeColor() {
    if (tray.climate.hasEnvironmentAlert) return CustomerColors.dangerRed;
    if (tray.stage == TrayGrowthStage.readyToHarvest) {
      return CustomerColors.accentEmerald;
    }
    return CustomerColors.primaryGreen;
  }

  @override
  Widget build(BuildContext context) {
    final m = ScreenMetrics.of(context);
    final badgeColor = _stageBadgeColor();

    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: EdgeInsets.all(m.itemSpacing + 2),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          tray.trayCode,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: m.fontSize(15),
                            fontWeight: FontWeight.w700,
                            color: CustomerColors.textPrimary,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          '${tray.mushroomSpecies} • Buồng ${tray.roomCode}',
                          style: TextStyle(
                            fontSize: m.fontSize(13),
                            color: CustomerColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                    decoration: BoxDecoration(
                      color: badgeColor.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      tray.climate.hasEnvironmentAlert
                          ? 'Cần chú ý'
                          : tray.stage.label,
                      style: TextStyle(
                        fontSize: m.fontSize(11.5),
                        fontWeight: FontWeight.w600,
                        color: badgeColor,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Tiến độ: ${tray.growthProgressPercent}%',
                    style: TextStyle(
                      fontSize: m.fontSize(12.5),
                      fontWeight: FontWeight.w600,
                      color: CustomerColors.textPrimary,
                    ),
                  ),
                  Text(
                    tray.daysRemaining == 0
                        ? 'Có thể thu hoạch'
                        : 'Còn ~${tray.daysRemaining} ngày',
                    style: TextStyle(
                      fontSize: m.fontSize(12.5),
                      color: CustomerColors.textSecondary,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 6),
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: LinearProgressIndicator(
                  value: tray.growthProgressPercent / 100,
                  minHeight: 8,
                  backgroundColor: CustomerColors.softMintBg,
                  valueColor: AlwaysStoppedAnimation<Color>(badgeColor),
                ),
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: [
                  _metricChip(
                    m,
                    Icons.thermostat,
                    '${tray.climate.temperatureC.toStringAsFixed(1)}°C',
                    !tray.climate.isTemperatureHealthy,
                  ),
                  _metricChip(
                    m,
                    Icons.water_drop_outlined,
                    '${tray.climate.humidityPercent.toStringAsFixed(0)}%',
                    !tray.climate.isHumidityHealthy,
                  ),
                  _metricChip(
                    m,
                    Icons.air,
                    '${tray.climate.co2Ppm} ppm',
                    false,
                  ),
                ],
              ),
              if (tray.stage == TrayGrowthStage.readyToHarvest &&
                  onQuickHarvest != null) ...[
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  height: m.minTouchTarget,
                  child: FilledButton.icon(
                    onPressed: tray.harvestRequested ? null : onQuickHarvest,
                    icon: Icon(
                      tray.harvestRequested
                          ? Icons.check_circle_outline
                          : Icons.agriculture_outlined,
                    ),
                    label: Text(
                      tray.harvestRequested
                          ? 'Đã gửi yêu cầu thu hoạch'
                          : 'Đặt thu hoạch khay này',
                      style: TextStyle(fontSize: m.fontSize(13.5)),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _metricChip(
    ScreenMetrics m,
    IconData icon,
    String label,
    bool isWarning,
  ) {
    final color = isWarning ? CustomerColors.dangerRed : CustomerColors.textSecondary;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
      decoration: BoxDecoration(
        color: isWarning
            ? CustomerColors.dangerRed.withValues(alpha: 0.08)
            : CustomerColors.softMintBg,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 15, color: color),
          const SizedBox(width: 4),
          Text(
            label,
            style: TextStyle(
              fontSize: m.fontSize(12),
              fontWeight: isWarning ? FontWeight.w600 : FontWeight.w500,
              color: color,
            ),
          ),
        ],
      ),
    );
  }
}