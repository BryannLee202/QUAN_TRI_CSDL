import 'package:flutter/material.dart';
import 'core/responsive/screen_metrics.dart';
import 'core/theme/customer_theme.dart';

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
      home: const _ResponsiveBootstrapPreview(),
    );
  }
}

class _ResponsiveBootstrapPreview extends StatelessWidget {
  const _ResponsiveBootstrapPreview();

  @override
  Widget build(BuildContext context) {
    final m = ScreenMetrics.of(context);
    return Scaffold(
      appBar: AppBar(title: const Text('Khởi tạo App Khách hàng')),
      body: SafeArea(
        child: Padding(
          padding: EdgeInsets.all(m.horizontalPadding),
          child: Card(
            child: Padding(
              padding: EdgeInsets.all(m.itemSpacing + 4),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Thông số tỉ lệ màn hình hiện tại',
                    style: TextStyle(
                      fontSize: m.fontSize(18),
                      fontWeight: FontWeight.bold,
                      color: CustomerColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text('Kích thước: ${m.width.toStringAsFixed(0)} x ${m.height.toStringAsFixed(0)} dp'),
                  Text('Tỉ lệ khung hình: ${m.aspectRatio.toStringAsFixed(2)}'),
                  Text('Nhóm thiết bị: ${m.sizeClass.name}'),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}