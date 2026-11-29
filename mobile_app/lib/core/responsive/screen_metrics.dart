import 'package:flutter/material.dart';

enum DeviceSizeClass {
  compact, // Man hinh nho / hep (width < 360)
  medium,  // Dien thoai pho bien (360 <= width <= 414)
  expanded // Dien thoai man hinh lon / fold / ngang (width > 414)
}

class ScreenMetrics {
  final BuildContext context;
  final Size size;
  final EdgeInsets padding;
  final double textScale;

  ScreenMetrics._(this.context, this.size, this.padding, this.textScale);

  factory ScreenMetrics.of(BuildContext context) {
    final media = MediaQuery.of(context);
    final rawScale = media.textScaler.scale(1.0);
    final clampedScale = rawScale.clamp(0.85, 1.2);
    return ScreenMetrics._(
      context,
      media.size,
      media.padding,
      clampedScale,
    );
  }

  double get width => size.width;
  double get height => size.height;

  double get aspectRatio => height / (width == 0 ? 1 : width);

  bool get isTallScreen => aspectRatio >= 2.05;
  bool get isLandscape => width > height;

  DeviceSizeClass get sizeClass {
    if (width < 360) return DeviceSizeClass.compact;
    if (width <= 414) return DeviceSizeClass.medium;
    return DeviceSizeClass.expanded;
  }

  double get horizontalPadding {
    switch (sizeClass) {
      case DeviceSizeClass.compact:
        return 12;
      case DeviceSizeClass.medium:
        return 16;
      case DeviceSizeClass.expanded:
        return 24;
    }
  }

  double get itemSpacing {
    switch (sizeClass) {
      case DeviceSizeClass.compact:
        return 10;
      case DeviceSizeClass.medium:
        return 12;
      case DeviceSizeClass.expanded:
        return 16;
    }
  }

  int gridColumns({int compactCols = 1, int mediumCols = 1, int expandedCols = 2}) {
    if (isLandscape && width >= 600) return expandedCols;
    switch (sizeClass) {
      case DeviceSizeClass.compact:
        return compactCols;
      case DeviceSizeClass.medium:
        return mediumCols;
      case DeviceSizeClass.expanded:
        return expandedCols;
    }
  }

  double fontSize(double base) {
    final widthFactor = (width / 390).clamp(0.9, 1.15);
    return base * widthFactor * textScale;
  }

  double get minTouchTarget => 48.0;
}