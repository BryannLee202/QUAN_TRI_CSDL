import 'package:flutter/material.dart';

class CustomerColors {
  static const primaryGreen = Color(0xFF1B5E20);
  static const accentEmerald = Color(0xFF2E7D32);
  static const softMintBg = Color(0xFFF4F8F5);
  static const cardSurface = Colors.white;
  static const textPrimary = Color(0xFF1A241E);
  static const textSecondary = Color(0xFF526358);
  static const warningAmber = Color(0xFFD97706);
  static const dangerRed = Color(0xFFDC2626);
  static const borderLight = Color(0xFFE1ECE4);
}

class CustomerTheme {
  static ThemeData get lightTheme {
    final base = ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(
        seedColor: CustomerColors.primaryGreen,
        primary: CustomerColors.primaryGreen,
        secondary: CustomerColors.accentEmerald,
        surface: CustomerColors.cardSurface,
      ),
      scaffoldBackgroundColor: CustomerColors.softMintBg,
    );

    return base.copyWith(
      appBarTheme: const AppBarTheme(
        backgroundColor: CustomerColors.cardSurface,
        foregroundColor: CustomerColors.textPrimary,
        elevation: 0,
        centerTitle: false,
      ),
      cardTheme: CardThemeData(
        color: CustomerColors.cardSurface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: CustomerColors.borderLight),
        ),
      ),
    );
  }
}