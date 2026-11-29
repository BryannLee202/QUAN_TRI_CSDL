# Smart Mushroom — Mobile App Khách Hàng (Flutter)

Ứng dụng di động định hướng **Flutter** dành cho **khách hàng** thuê/theo dõi khay nấm, tối ưu đa tỉ lệ và kích thước màn hình điện thoại, đặt tách biệt hoàn toàn trong thư mục `mobile_app/` để không làm ảnh hưởng đến giao diện hay mã nguồn web hiện có.

## 1. Phân tách vai trò & tính năng bổ sung cho Khách hàng
- **Web (Operator Hub / Quản trị):** Phù hợp quản lý vận hành chi tiết, cấu hình buồng, phân quyền và quản trị dữ liệu hệ thống.
- **Mobile App (Customer):** Tập trung thao tác nhanh, dễ nhìn trên điện thoại cho khách hàng:
  - Xem nhanh số lượng khay đang thuê, số khay sẵn sàng thu hoạch và số cảnh báo môi trường.
  - Lọc danh sách khay theo trạng thái (`Tất cả`, `Sẵn thu hoạch`, `Cần chú ý`) và kéo để làm mới dữ liệu.
  - Xem chi tiết từng khay: khung camera/timelapse theo tỉ lệ khung hình chuẩn `16:9` (`AspectRatio`), thanh trượt mốc ngày phát triển, chỉ số nhiệt độ / độ ẩm / CO2.
  - Gửi yêu cầu đặt thu hoạch trực tiếp và theo dõi trung tâm thông báo/cảnh báo (đánh dấu đã đọc, cảnh báo khẩn cấp).

## 2. Cơ chế thích ứng tỉ lệ màn hình điện thoại (Responsive)
Sử dụng `MediaQuery` và `LayoutBuilder` qua lớp `ScreenMetrics` (`lib/core/responsive/screen_metrics.dart`) và `ResponsiveLayout` (`lib/core/responsive/responsive_builder.dart`):

| Nhóm thiết bị / Tỉ lệ | Độ rộng / Tỉ lệ tham chiếu | Cách thích ứng giao diện |
| :--- | :--- | :--- |
| **Compact** (màn hình nhỏ/hẹp) | `width < 360dp` | Padding ngang gọn `12dp`, lưới `1` cột, thẻ chỉ số xếp dọc tránh tràn chữ, scale chữ an toàn. |
| **Medium** (điện thoại phổ biến) | `360dp <= width <= 414dp` | Padding ngang `16dp`, lưới `1` cột danh sách, thẻ chỉ số xếp ngang gọn gàng. |
| **Expanded** (màn hình lớn / ngang) | `width > 414dp` hoặc ngang `>= 600dp` | Padding ngang `24dp`, tự động mở rộng lưới `2` cột cho danh sách khay. |
| **Màn hình dài / tỉ lệ cao** | `height / width >= 2.05` | Dùng `ListView` + `SafeArea` + `AspectRatio` cho vùng camera/timelapse để không méo khung hình. |
| **Vùng chạm ngón tay** | Tối thiểu `48dp` | Nút hành động và chip lọc đảm bảo độ cao tối thiểu `48.0dp` để dễ thao tác một tay. |

## 3. Cách chạy ứng dụng Flutter
```powershell
cd mobile_app
flutter pub get
flutter run