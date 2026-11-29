import 'package:flutter/material.dart';
import '../core/responsive/screen_metrics.dart';
import '../core/theme/customer_theme.dart';
import '../models/mushroom_tray_model.dart';

class CustomerAlertsScreen extends StatefulWidget {
  final List<CustomerAlertItem> initialAlerts;
  final VoidCallback? onMarkAllRead;

  const CustomerAlertsScreen({
    super.key,
    required this.initialAlerts,
    this.onMarkAllRead,
  });

  @override
  State<CustomerAlertsScreen> createState() => _CustomerAlertsScreenState();
}

class _CustomerAlertsScreenState extends State<CustomerAlertsScreen> {
  late List<CustomerAlertItem> _alerts;

  @override
  void initState() {
    super.initState();
    _alerts = List<CustomerAlertItem>.from(widget.initialAlerts);
  }

  void _markAllRead() {
    setState(() {
      _alerts = _alerts.map((a) => a.copyWith(isRead: true)).toList();
    });
    widget.onMarkAllRead?.call();
  }

  @override
  Widget build(BuildContext context) {
    final m = ScreenMetrics.of(context);
    final hasUnread = _alerts.any((a) => !a.isRead);

    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Thông báo & Cảnh báo',
          style: TextStyle(
            fontSize: m.fontSize(17),
            fontWeight: FontWeight.w700,
          ),
        ),
        actions: [
          if (hasUnread)
            TextButton(
              onPressed: _markAllRead,
              child: Text(
                'Đã đọc tất cả',
                style: TextStyle(fontSize: m.fontSize(12.5)),
              ),
            ),
        ],
      ),
      body: SafeArea(
        child: _alerts.isEmpty
            ? Center(
                child: Text(
                  'Chưa có thông báo mới.',
                  style: TextStyle(
                    fontSize: m.fontSize(14),
                    color: CustomerColors.textSecondary,
                  ),
                ),
              )
            : ListView.separated(
                padding: EdgeInsets.all(m.horizontalPadding),
                itemCount: _alerts.length,
                separatorBuilder: (_, __) => SizedBox(height: m.itemSpacing),
                itemBuilder: (context, index) {
                  final alert = _alerts[index];
                  final accent = alert.isUrgent
                      ? CustomerColors.dangerRed
                      : CustomerColors.primaryGreen;

                  return Card(
                    child: ListTile(
                      contentPadding: const EdgeInsets.all(14),
                      leading: CircleAvatar(
                        backgroundColor: accent.withValues(alpha: 0.12),
                        child: Icon(
                          alert.isUrgent
                              ? Icons.warning_amber_rounded
                              : Icons.eco_outlined,
                          color: accent,
                        ),
                      ),
                      title: Text(
                        alert.title,
                        style: TextStyle(
                          fontSize: m.fontSize(14),
                          fontWeight:
                              alert.isRead ? FontWeight.w500 : FontWeight.w700,
                          color: CustomerColors.textPrimary,
                        ),
                      ),
                      subtitle: Padding(
                        padding: const EdgeInsets.only(top: 6),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              alert.detail,
                              style: TextStyle(
                                fontSize: m.fontSize(12.5),
                                color: CustomerColors.textSecondary,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              alert.timeLabel,
                              style: TextStyle(
                                fontSize: m.fontSize(11.5),
                                color: CustomerColors.textSecondary,
                              ),
                            ),
                          ],
                        ),
                      ),
                      onTap: () {
                        if (!alert.isRead) {
                          setState(() {
                            _alerts[index] = alert.copyWith(isRead: true);
                          });
                        }
                      },
                    ),
                  );
                },
              ),
      ),
    );
  }
}