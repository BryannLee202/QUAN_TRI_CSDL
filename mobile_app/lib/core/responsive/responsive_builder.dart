import 'package:flutter/material.dart';
import 'screen_metrics.dart';

class ResponsiveLayout extends StatelessWidget {
  final Widget Function(BuildContext context, ScreenMetrics metrics) compact;
  final Widget Function(BuildContext context, ScreenMetrics metrics)? medium;
  final Widget Function(BuildContext context, ScreenMetrics metrics)? expanded;

  const ResponsiveLayout({
    super.key,
    required this.compact,
    this.medium,
    this.expanded,
  });

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final metrics = ScreenMetrics.of(context);
        switch (metrics.sizeClass) {
          case DeviceSizeClass.compact:
            return compact(context, metrics);
          case DeviceSizeClass.medium:
            return (medium ?? compact)(context, metrics);
          case DeviceSizeClass.expanded:
            return (expanded ?? medium ?? compact)(context, metrics);
        }
      },
    );
  }
}