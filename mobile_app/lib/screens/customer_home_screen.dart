import 'package:flutter/material.dart';
import '../core/responsive/screen_metrics.dart';
import '../core/theme/customer_theme.dart';
import '../models/mushroom_tray_model.dart';
import '../services/customer_farm_service.dart';
import '../widgets/tray_rental_card.dart';

enum TrayFilterType {
  all('Tất cả'),
  ready('Sẵn thu hoạch'),
  alert('Cần chú ý');

  final String label;
  const TrayFilterType(this.label);
}

class CustomerHomeScreen extends StatefulWidget {
  final void Function(MushroomTrayRental tray)? onOpenTrayDetail;
  final void Function(List<CustomerAlertItem> alerts, VoidCallback onMarkAllRead)?
      onOpenAlerts;

  const CustomerHomeScreen({
    super.key,
    this.onOpenTrayDetail,
    this.onOpenAlerts,
  });

  @override
  State<CustomerHomeScreen> createState() => _CustomerHomeScreenState();
}

class _CustomerHomeScreenState extends State<CustomerHomeScreen> {
  final CustomerFarmService _service = CustomerFarmService();
  List<MushroomTrayRental> _trays = [];
  List<CustomerAlertItem> _alerts = [];
  TrayFilterType _selectedFilter = TrayFilterType.all;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() => _loading = true);
    final trays = await _service.fetchCustomerTrays();
    final alerts = await _service.fetchCustomerAlerts();
    if (!mounted) return;
    setState(() {
      _trays = trays;
      _alerts = alerts;
      _loading = false;
    });
  }

  void _requestHarvest(String trayId) {
    setState(() {
      _trays = _trays.map((item) {
        if (item.trayId != trayId) return item;
        return item.copyWith(harvestRequested: true);
      }).toList();
    });
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Đã ghi nhận yêu cầu thu hoạch khay nấm của bạn.'),
      ),
    );
  }

  void _markAllAlertsRead() {
    setState(() {
      _alerts = _alerts.map((a) => a.copyWith(isRead: true)).toList();
    });
  }

  List<MushroomTrayRental> get _filteredTrays {
    switch (_selectedFilter) {
      case TrayFilterType.all:
        return _trays;
      case TrayFilterType.ready:
        return _trays
            .where((t) => t.stage == TrayGrowthStage.readyToHarvest)
            .toList();
      case TrayFilterType.alert:
        return _trays.where((t) => t.climate.hasEnvironmentAlert).toList();
    }
  }

  @override
  Widget build(BuildContext context) {
    final m = ScreenMetrics.of(context);
    final unreadCount = _alerts.where((a) => !a.isRead).length;
    final readyCount =
        _trays.where((t) => t.stage == TrayGrowthStage.readyToHarvest).length;
    final alertCount =
        _trays.where((t) => t.climate.hasEnvironmentAlert).length;
    final columns = m.gridColumns(compactCols: 1, mediumCols: 1, expandedCols: 2);
    final visibleTrays = _filteredTrays;

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Trang trại nấm của tôi',
              style: TextStyle(
                fontSize: m.fontSize(18),
                fontWeight: FontWeight.w700,
              ),
            ),
            Text(
              'Theo dõi trực tiếp cho khách hàng',
              style: TextStyle(
                fontSize: m.fontSize(12),
                color: CustomerColors.textSecondary,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            onPressed: _loadData,
            tooltip: 'Làm mới',
            icon: const Icon(Icons.refresh),
          ),
          Stack(
            alignment: Alignment.center,
            children: [
              IconButton(
                onPressed: widget.onOpenAlerts == null
                    ? null
                    : () => widget.onOpenAlerts!(_alerts, _markAllAlertsRead),
                icon: const Icon(Icons.notifications_outlined),
              ),
              if (unreadCount > 0)
                Positioned(
                  right: 8,
                  top: 8,
                  child: Container(
                    padding: const EdgeInsets.all(4),
                    decoration: const BoxDecoration(
                      color: CustomerColors.dangerRed,
                      shape: BoxShape.circle,
                    ),
                    child: Text(
                      '$unreadCount',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 10,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
      body: SafeArea(
        child: _loading
            ? const Center(child: CircularProgressIndicator())
            : RefreshIndicator(
                onRefresh: _loadData,
                child: ListView(
                  padding: EdgeInsets.all(m.horizontalPadding),
                  children: [
                    _buildSummaryRow(m, _trays.length, readyCount, alertCount),
                    SizedBox(height: m.itemSpacing + 2),
                    _buildFilterChips(m),
                    SizedBox(height: m.itemSpacing + 2),
                    if (visibleTrays.isEmpty)
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(24),
                          child: Center(
                            child: Text(
                              'Không có khay nấm nào thuộc nhóm này.',
                              style: TextStyle(
                                fontSize: m.fontSize(14),
                                color: CustomerColors.textSecondary,
                              ),
                            ),
                          ),
                        ),
                      )
                    else if (columns == 1)
                      ...visibleTrays.map(
                        (tray) => Padding(
                          padding: EdgeInsets.only(bottom: m.itemSpacing),
                          child: TrayRentalCard(
                            tray: tray,
                            onTap: () => widget.onOpenTrayDetail?.call(tray),
                            onQuickHarvest: () => _requestHarvest(tray.trayId),
                          ),
                        ),
                      )
                    else
                      GridView.builder(
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        itemCount: visibleTrays.length,
                        gridDelegate:
                            SliverGridDelegateWithFixedCrossAxisCount(
                          crossAxisCount: columns,
                          crossAxisSpacing: m.itemSpacing,
                          mainAxisSpacing: m.itemSpacing,
                          childAspectRatio: 1.25,
                        ),
                        itemBuilder: (context, index) {
                          final tray = visibleTrays[index];
                          return TrayRentalCard(
                            tray: tray,
                            onTap: () => widget.onOpenTrayDetail?.call(tray),
                            onQuickHarvest: () =>
                                _requestHarvest(tray.trayId),
                          );
                        },
                      ),
                  ],
                ),
              ),
      ),
    );
  }

  Widget _buildSummaryRow(
    ScreenMetrics m,
    int total,
    int ready,
    int alert,
  ) {
    return Row(
      children: [
        Expanded(
          child: _summaryTile(
            m,
            'Đang thuê',
            '$total khay',
            CustomerColors.primaryGreen,
          ),
        ),
        SizedBox(width: m.itemSpacing),
        Expanded(
          child: _summaryTile(
            m,
            'Sẵn thu hoạch',
            '$ready khay',
            CustomerColors.accentEmerald,
          ),
        ),
        SizedBox(width: m.itemSpacing),
        Expanded(
          child: _summaryTile(
            m,
            'Cảnh báo',
            '$alert khay',
            alert > 0 ? CustomerColors.dangerRed : CustomerColors.textSecondary,
          ),
        ),
      ],
    );
  }

  Widget _summaryTile(
    ScreenMetrics m,
    String title,
    String value,
    Color accent,
  ) {
    return Card(
      child: Padding(
        padding: EdgeInsets.symmetric(
          horizontal: m.sizeClass == DeviceSizeClass.compact ? 8 : 12,
          vertical: 12,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              title,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: m.fontSize(11.5),
                color: CustomerColors.textSecondary,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              value,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: m.fontSize(15),
                fontWeight: FontWeight.w700,
                color: accent,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFilterChips(ScreenMetrics m) {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Row(
        children: TrayFilterType.values.map((filter) {
          final selected = _selectedFilter == filter;
          return Padding(
            padding: const EdgeInsets.only(right: 8),
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: m.minTouchTarget),
              child: ChoiceChip(
                label: Text(
                  filter.label,
                  style: TextStyle(fontSize: m.fontSize(13)),
                ),
                selected: selected,
                onSelected: (_) => setState(() => _selectedFilter = filter),
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}