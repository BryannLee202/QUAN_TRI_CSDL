import 'package:flutter/material.dart';
import 'core/theme/customer_theme.dart';
import 'models/mushroom_tray_model.dart';
import 'screens/customer_alerts_screen.dart';
import 'screens/customer_home_screen.dart';
import 'screens/tray_detail_screen.dart';

void main() {
  runApp(const MushroomCustomerApp());
}

class MushroomCustomerApp extends StatelessWidget {
  const MushroomCustomerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Smart Mushroom - Khách hàng',
      debugShowCheckedModeBanner: false,
      theme: CustomerTheme.lightTheme,
      home: const CustomerRootShell(),
    );
  }
}

class CustomerRootShell extends StatefulWidget {
  const CustomerRootShell({super.key});

  @override
  State<CustomerRootShell> createState() => _CustomerRootShellState();
}

class _CustomerRootShellState extends State<CustomerRootShell> {
  int _homeVersion = 0;

  void _openTrayDetail(BuildContext context, MushroomTrayRental tray) {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => TrayDetailScreen(
          tray: tray,
          onRequestHarvest: () {
            setState(() => _homeVersion++);
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text('Đã gửi yêu cầu thu hoạch cho khay ${tray.trayCode}.'),
              ),
            );
          },
        ),
      ),
    );
  }

  void _openAlerts(
    BuildContext context,
    List<CustomerAlertItem> alerts,
    VoidCallback onMarkAllRead,
  ) {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => CustomerAlertsScreen(
          initialAlerts: alerts,
          onMarkAllRead: () {
            onMarkAllRead();
            setState(() => _homeVersion++);
          },
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return CustomerHomeScreen(
      key: ValueKey(_homeVersion),
      onOpenTrayDetail: (tray) => _openTrayDetail(context, tray),
      onOpenAlerts: (alerts, onMarkAllRead) =>
          _openAlerts(context, alerts, onMarkAllRead),
    );
  }
}