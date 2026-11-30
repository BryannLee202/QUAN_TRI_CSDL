# 📋 BẢNG PHÂN CÔNG NHIỆM VỤ & ĐÓNG GÓP THÀNH VIÊN
## ĐỀ ÁN: HỆ THỐNG QUẢN LÝ NUÔI TRỒNG NẤM THÔNG MINH TÍCH HỢP CHO THUÊ VÀ GIÁM SÁT TỪ XA (MUSHROOMCLOUD FAAS)
* **Học phần**: Hệ Quản Trị Cơ Sở Dữ Liệu (MS SQL Server 2022 / T-SQL) & Phát Triển Ứng Dụng Web / Mobile
* **Giảng viên hướng dẫn**: Hội đồng Đánh giá & Giảng viên Bộ môn
* **Kho lưu trữ GitHub**: `https://github.com/BryannLee202/QUAN_TRI_CSDL`
* **Nhóm thực hiện**: Nhóm 5 thành viên

---

## 📊 BẢNG TỔNG HỢP ĐÓNG GÓP & VAI TRÒ (EXECUTIVE SUMMARY)

| STT | Họ và Tên | Vai trò chính | Phân hệ phụ trách chính | Đóng góp (%) | Đánh giá |
|:---:|:---|:---|:---|:---:|:---:|
| **1** | **Lê Minh Tài** *(Trưởng nhóm)* | System Architect & Database Lead | Kiến trúc hệ thống, Toàn bộ CSDL SQL Server (Schema, SP, Trigger, Index, Transaction ACID), Backend Gateway, Mobile Expo, Master QA Runner | **100% (Lead)** | Xuất sắc |
| **2** | **Võ Duy Thịnh** | IoT & Operator Lead | Trung tâm Điều hành Operator (`/operator`), Kết nối Socket.io thời gian thực, IoT Binary Modbus RTU / ESP32, Docker & OpenAPI Swagger | **100% (Sub-lead)** | Xuất sắc |
| **3** | **Đăng** | Mobile Developer & Concurrency QA | Ứng dụng di động Flutter (`mobile_app/`), Luồng khách hàng (Camera, Timelapse 30 ngày), Kiểm thử tải đồng thời (`load_test_concurrency.js`) | **100% (Core)** | Xuất sắc |
| **4** | **Nguyễn Thanh Hiền** | Security Engineer & BDD QA | Kiểm thử an toàn bảo mật, Fuzzing BLNS chống SQLi/XSS, Kịch bản BDD Cucumber Gherkin, Sàn nông sản FaaS & Ký gửi sau thu hoạch (`/marketplace`) | **100% (Core)** | Xuất sắc |
| **5** | **Hoàng Huy** | Database Admin & Business Analyst | Đo lường hiệu năng Execution Plan (Index Seek vs Scan), Quản trị buồng nuôi & Người dùng (CRUD Admin), Khảo sát giá thị trường & Phân tích ROI | **100% (Core)** | Xuất sắc |

---

## 🧑‍💻 CHI TIẾT NHIỆM VỤ TỪNG THÀNH VIÊN

---

### 1. Lê Minh Tài (Trưởng Nhóm – Kiến Trúc Sư CSDL & Toàn Hệ Thống)
* **Email / Git**: `leminhtai2222005@gmail.com` | `LeMinhTai`
* **Trách nhiệm cốt lõi**:
  1. **Thiết kế & Lập trình Cơ sở dữ liệu Microsoft SQL Server 2022**:
     - Thiết kế toàn bộ Schema chuẩn hóa 3NF gồm 14 bảng quan hệ, toàn vẹn dữ liệu, khóa ngoại (Foreign Keys), ràng buộc Check/Default/Unique.
     - Viết Stored Procedure giao dịch phân tán có xử lý lỗi `TRY...CATCH` và bảo toàn tính toàn vẹn ACID:
       + `sp_CreateRentalOrder`: Khóa dòng `UPDLOCK, ROWLOCK` ở mức cô lập `SERIALIZABLE` để giải quyết triệt để 4 vấn đề truy xuất đồng thời (*Lost Update, Dirty Read, Non-Repeatable Read, Phantom Read*), chống đặt trùng khay (Overbooking).
       + `sp_HarvestTray`: Hoàn tất chu kỳ nuôi trồng, sinh mã QR truy xuất nguồn gốc nông sản VietGAP.
       + `sp_BulkUpdateSensorTelemetry`: Nạp gói dữ liệu chuỗi thời gian lớn với hiệu năng cao.
     - Viết T-SQL DML Trigger `trg_AutoEnvironmentAlert`: Tự động kích hoạt khi cảm biến vượt ngưỡng, tự động phát lệnh bật Quạt hút / Phun sương, tích hợp thuật toán vùng trễ **Hysteresis 10%** để chống hiện tượng rơ-le bật/tắt liên tục (Chattering).
     - Thiết kế hệ thống Chỉ mục tối ưu: Clustered Index, Non-Clustered Composite Index trên `TelemetryData(RoomId, RecordedAt DESC) INCLUDE (Temperature, Humidity, CO2Level)` phục vụ vẽ biểu đồ vi khí hậu dưới 50ms.
  2. **Phát triển Tầng Backend Gateway & Bảo mật Core**:
     - Xây dựng Web Server Node.js / Express bằng TypeScript theo kiến trúc phân tầng chuẩn: *Routes -> Controllers -> Services -> Repositories -> SQL Server Native Driver*.
     - Hệ thống xác thực JWT kép (Access Token & Refresh Token), mã hóa mật khẩu Bcrypt, phân quyền đa vai trò RBAC 3 cấp độ (`Admin`, `Operator`, `Customer`).
  3. **Phát triển Tầng Frontend & Mobile App Expo**:
     - Xây dựng ứng dụng Web Next.js 14 App Router, tích hợp mô hình 3D buồng kính lập phương Three.js xoay 360 độ.
     - Phát triển ứng dụng di động React Native Expo (`mobile/`) cho khách hàng theo dõi khay nấm 24/7.
     - Tích hợp API thời tiết thực tế Open-Meteo TP.HCM (Thủ Đức) và chuẩn Web Serial USB kết nối vi điều khiển.
  4. **Quản lý Dự án & Bộ Kiểm Thử Master QA**:
     - Viết bộ kiểm thử tổng hợp `scripts/run_awesome_test_suite.js` và `scripts/test-runner.js` chạy tự động 18/18 kịch bản T-SQL.
     - Quản lý kho mã nguồn GitHub, điều phối PR, thiết lập kịch bản khởi động 1-Click `Chay_He_Thong.bat`.
* **Minh chứng mã nguồn phụ trách**:
  - `database/01_schema.sql`, `database/02_tsql_logic.sql`, `database/03_indexes.sql`
  - `backend/src/server.ts`, `backend/src/services/database.service.ts`, `backend/src/middlewares/auth.middleware.ts`
  - `frontend/src/app/khay-cua-toi/page.tsx`, `frontend/src/components/3d/MushroomChamber3D.tsx`
  - `mobile/App.tsx`, `scripts/run_awesome_test_suite.js`

---

### 2. Võ Duy Thịnh (IoT Integration & Operator Hub Lead)
* **Email / Git**: `thinh20032006@gmail.com` | `Vo Duy Thinh`
* **Trách nhiệm cốt lõi**:
  1. **Xây dựng Trung Tâm Điều Hành Kỹ Thuật Viên (Operator Center - `/operator`)**:
     - Phát triển giao diện ma trận khay nuôi trực quan (`TrayMatrix`): hiển thị trạng thái từng khay theo màu sắc sinh học (Xanh lá: Đang nuôi, Đỏ/Cam: Cảnh báo, Nâu: Bảo trì, Trắng ngà: Trống sẵn sàng).
     - Thiết kế cụm công tắc phần cứng phong cách iOS (`HardwareControls`): cho phép kỹ thuật viên cưỡng bức bật/tắt Quạt thông gió CO2 và Máy phun sương siêu âm.
     - Phát triển hộp tin cảnh báo thời gian thực (`AlertFeed`): nhận diện sự cố vi khí hậu tức thì kèm nút tiếp nhận và đóng cảnh báo.
  2. **Tích hợp Luồng Dữ Liệu Thời Gian Thực Socket.io**:
     - Viết custom hook `useOperatorSocket` ở frontend kết nối với WebSocket Gateway tại backend.
     - Cập nhật số liệu nhiệt độ, độ ẩm, CO2 và trạng thái thiết bị rơ-le theo chu kỳ milli-giây mà không cần tải lại trang.
  3. **Nghiên cứu & Giả lập Giao thức Nhị phân IoT (Modbus RTU / ESP32)**:
     - Xây dựng đặc tả gói tin nhị phân 11 bytes truyền qua cổng UART/Serial kèm mã kiểm tra lỗi CRC-16.
     - Viết kịch bản kiểm thử hợp đồng dữ liệu OpenAPI Swagger (`swagger_coverage_test.js`) đảm bảo 100% routes được tài liệu hóa.
  4. **Đóng gói Triển khai Docker**:
     - Viết cấu hình `docker-compose.yml` và Dockerfile phục vụ môi trường Production và kiểm thử tự động.
* **Minh chứng mã nguồn phụ trách**:
  - `frontend/src/app/operator/page.tsx`, `frontend/src/components/operator/HardwareControls.tsx`
  - `frontend/src/components/operator/TrayMatrix.tsx`, `frontend/src/components/operator/AlertFeed.tsx`
  - `frontend/src/hooks/useOperatorSocket.ts`, `backend/src/sockets/sensor.socket.ts`
  - `docs/IOT_BINARY_PROTOCOL_SPEC.md`, `tests/swagger_coverage_test.js`, `docker-compose.yml`

---

### 3. Đăng (Mobile Developer Flutter & Concurrency QA)
* **Email / Git**: `dang0382482793@gmail.com` | `Dang`
* **Trách nhiệm cốt lõi**:
  1. **Phát triển Ứng Dụng Di Động Flutter Độc Lập (`mobile_app/`)**:
     - Khởi tạo kiến trúc dự án Flutter, cấu trúc Provider / State Management đáp ứng đa tỉ lệ màn hình (Responsive Mobile UI).
     - Xây dựng Màn hình Tổng quan và Danh sách Khay Nấm (`overview_screen.dart`, `tray_list_screen.dart`): hiển thị thẻ khay nấm trực quan với tiến độ sinh trưởng (%) và đồng hồ đếm ngược ngày thu hoạch.
     - Xây dựng Màn hình Chi tiết Khay & Thước tua Timelapse (`tray_detail_screen.dart`, `timelapse_view.dart`): cho phép khách hàng tua tiến trình phát triển từ Ngày 01 (bào tử bung sợi) đến Ngày 30 (nấm trưởng thành sẵn sàng thu hoạch).
     - Xây dựng trung tâm thông báo khách hàng và màn hình cá nhân tài khoản.
  2. **Kiểm Thử Tải Đồng Thời & Chống Race Condition (`load_test_concurrency.js`)**:
     - Thiết lập kịch bản kiểm thử tải đồng thời: giả lập 10 đến 50 luồng khách hàng cùng gửi lệnh thuê duy nhất 1 khay nấm tại cùng một tích tắc milli-giây.
     - Đo lường và chứng minh cơ chế khóa dòng `UPDLOCK, ROWLOCK` của SQL Server chỉ cho phép đúng 1 giao dịch thành công (HTTP 200/201), các giao dịch còn lại nhận lỗi nghiệp vụ `Khay đã có người thuê` (HTTP 409), bảo vệ CSDL nguyên vẹn.
  3. **Hoàn Thiện Ràng Buộc Backend Quản Lý Tài Khoản**:
     - Bổ sung xác thực kiểm tra định dạng email và số điện thoại duy nhất trong hệ thống.
     - Cài đặt cơ chế bảo vệ tài khoản Quản trị viên gốc (`admin@mushroomcloud.test`) không bị vô hiệu hóa hoặc hạ quyền ngoài ý muốn.
* **Minh chứng mã nguồn phụ trách**:
  - `mobile_app/lib/screens/overview_screen.dart`, `mobile_app/lib/screens/tray_detail_screen.dart`
  - `mobile_app/lib/screens/tray_list_screen.dart`, `mobile_app/lib/services/mushroom_service.dart`
  - `mobile_app/lib/models/mushroom_tray.dart`, `tests/load_test_concurrency.js`
  - `backend/src/controllers/user.controller.ts` (các hàm validation nâng cao)

---

### 4. Nguyễn Thanh Hiền (Security Engineer, BDD QA & Marketplace Lead)
* **Email / Git**: `alanhien123@gmail.com` | `Nguyen Thanh Hien` / `BryannLee202`
* **Trách nhiệm cốt lõi**:
  1. **Kiểm Thử An Toàn Bảo Mật & Fuzzing Dữ Liệu Đầu Vào**:
     - Viết kịch bản kiểm thử bảo mật nâng cao `fuzz_test_naughty_strings.js` sử dụng tập chuỗi độc hại nổi tiếng *Big List of Naughty Strings (BLNS)*.
     - Kiểm tra khả năng phòng thủ của hệ thống trước các cuộc tấn công SQL Injection, Cross-Site Scripting (XSS), Command Injection, Unicode Boundary Errors và chuỗi byte đặc biệt.
     - Cấu hình các middleware bảo mật: Helmet HTTP Headers, CORS Whitelist, Rate Limiting chống Brute-force mật khẩu.
  2. **Kiểm Thử Hướng Hành Vi BDD (Behavior-Driven Development) với Cucumber**:
     - Viết kịch bản Gherkin chuẩn hóa trong `features/auth_rbac.feature` và `features/rental_lifecycle.feature`.
     - Hiện thực các bước kiểm thử tự động với `@cucumber/cucumber`: kiểm tra luồng cấp phát JWT token, phân quyền truy cập endpoint và chu trình vòng đời khay nấm.
  3. **Xây Dựng Sàn Nông Sản FaaS & Ký Gửi Nấm Sau Thu Hoạch (`/marketplace`)**:
     - Phát triển cổng thương mại điện tử kết nối người thuê nấm và thị trường tiêu thụ nấm sạch.
     - Cho phép khách hàng sau khi thu hoạch có thể lựa chọn: nhận nấm tươi đóng gói tại nhà hoặc ký gửi lại sàn để bán thương mại thu hồi vốn và sinh lời.
  4. **Chuẩn Hóa Nhận Diện Thương Hiệu & Trải Nghiệm Người Dùng (Branding & UX)**:
     - Đồng bộ bảng màu cao cấp Champagne Gold & Xám Titan Da Phiến cho giao diện buồng kính 3D và AI Chatbot tư vấn nông nghiệp.
* **Minh chứng mã nguồn phụ trách**:
  - `tests/fuzz_test_naughty_strings.js`, `backend/src/middlewares/security.middleware.ts`
  - `features/auth_rbac.feature`, `features/step_definitions/auth_steps.js`, `docs/BDD_CUCUMBER_SPECIFICATION.md`
  - `frontend/src/app/marketplace/page.tsx`, `frontend/src/components/marketplace/MarketplaceGrid.tsx`
  - `frontend/src/components/chat/MushroomAiChatbot.tsx`

---

### 5. Hoàng Huy (Database Admin & Business Analyst)
* **Email / Git**: `hoanghuy216412@gmail.com` | `hoanghuy-arch`
* **Trách nhiệm cốt lõi**:
  1. **Đo Lường & Tối Ưu Hiệu Năng Truy Vấn CSDL (Query Optimization & Execution Plan)**:
     - Thực thi thực nghiệm so sánh kế hoạch thực thi đồ họa (**Graphical Execution Plan**) trong SQL Server Management Studio (SSMS).
     - Phân tích chi tiết sự khác biệt giữa phép quét toàn bảng tốn kém (*Table Scan / Clustered Index Scan*) và phép tìm kiếm nhanh qua chỉ mục (*Index Seek*), chứng minh tốc độ truy vấn lịch sử vi khí hậu tăng gấp **10 đến 50 lần**.
     - Hoàn thiện kịch bản chạy CSDL tự động sạch lỗi `database/run_all.sql`.
  2. **Phát Triển Phân Hệ Quản Trị Buồng Nuôi (Room Management - Admin Hub)**:
     - Xây dựng trọn bộ REST API CRUD buồng nuôi (`/api/admin/rooms`): thêm mới buồng, chỉnh sửa thông số vi khí hậu tiêu chuẩn cho từng giống nấm (Nhiệt độ tối ưu, Độ ẩm tối ưu, Ngưỡng CO2 nguy hiểm).
     - Thiết kế giao diện quản trị buồng nuôi: modal form tạo mới và chỉnh sửa ngưỡng cảnh báo trực quan cho Quản trị viên.
  3. **Phát Triển Phân Hệ Quản Trị Người Dùng (User Management - Admin Hub)**:
     - Xây dựng các route và controller quản lý tài khoản: danh sách người dùng, cấp quyền, kích hoạt/khóa tài khoản khách hàng hoặc kỹ thuật viên.
     - Thiết kế giao diện quản trị phân quyền trực quan trên bảng Admin Dashboard.
  4. **Khảo Sát Giá Nông Sản & Mô Hình Tính Toán Kinh Tế ROI**:
     - Thu thập dữ liệu giá thị trường các loại nấm ăn và nấm dược liệu (Bào ngư, Linh chi, Hầu thủ, Đông trùng hạ thảo) qua kịch bản `market_price_scraper.js`.
     - Xây dựng thuật toán dự toán chi phí phôi nấm, tiền điện buồng lạnh, công vận hành và tính toán tỷ suất sinh lời (ROI) cho khách hàng đầu tư thuê giàn nấm.
* **Minh chứng mã nguồn phụ trách**:
  - `database/run_all.sql`, `database/03_indexes.sql`
  - `backend/src/controllers/admin_room.controller.ts`, `backend/src/routes/admin_room.routes.ts`
  - `backend/src/controllers/admin_user.controller.ts`, `backend/src/routes/admin_user.routes.ts`
  - `frontend/src/components/operator/AdminRoomModal.tsx`, `scripts/market_price_scraper.js`

---

## 🎤 HƯỚNG DẪN TRẢ LỜI VẤN ĐÁP KHI GIẢNG VIÊN HỎI VỀ ĐÓNG GÓP

Khi Thầy/Cô lật giở mã nguồn hoặc hỏi từng sinh viên trong buổi bảo vệ, các thành viên hãy trả lời dứt khoát, tự tin theo các ý sau:

### 1. Nếu Thầy hỏi Bạn Lê Minh Tài:
> **Câu hỏi**: *"Em làm phần nào trong đồ án này? Tại sao em chọn mức cô lập SERIALIZABLE và dùng UPDLOCK, ROWLOCK trong CSDL?"*  
> **Trả lời**: *"Thưa Thầy, em là Trưởng nhóm, phụ trách thiết kế toàn bộ kiến trúc hệ thống và Cơ sở dữ liệu Microsoft SQL Server 2022. Khi nhiều khách hàng cùng click thuê 1 khay nấm tại cùng một tích tắc, nếu chỉ dùng `SELECT` kiểm tra rồi mới `UPDATE`, hệ thống sẽ bị lỗi tranh chấp (Race Condition / Lost Update). Em đã thiết kế Stored Procedure `sp_CreateRentalOrder` kết hợp mức cô lập `SERIALIZABLE` và gợi ý khóa dòng `UPDLOCK, ROWLOCK`. Khi tiến trình thứ nhất đọc dòng, SQL Server lập tức đặt khóa `U` và nâng cấp thành khóa `X` khi `UPDATE`, buộc các tiến trình sau phải xếp hàng chờ và nhận thông báo khay đã được thuê, triệt tiêu 100% tình trạng đặt trùng mà vẫn đảm bảo tính toàn vẹn ACID."*

### 2. Nếu Thầy hỏi Bạn Võ Duy Thịnh:
> **Câu hỏi**: *"Phần IoT và Trung tâm điều hành Operator do ai làm? Cơ chế nhận dữ liệu thời gian thực hoạt động như thế nào?"*  
> **Trả lời**: *"Thưa Thầy, em phụ trách phân hệ Trung tâm Điều hành Kỹ thuật (`/operator`) và kết nối IoT thời gian thực. Em sử dụng WebSocket (Socket.io) qua custom hook `useOperatorSocket`. Khi cảm biến trong buồng nuôi gửi dữ liệu vi khí hậu hoặc có cảnh báo vượt ngưỡng do Trigger CSDL bắn ra, backend sẽ phát sự kiện `sensor_update` và `telemetry_alert`. Giao diện của em cập nhật số liệu ngay lập tức trên các đồng hồ đo và ma trận khay nuôi mà không cần F5 trình duyệt. Đồng thời, công tắc điều khiển rơ-le Quạt hút và Máy phun sương của em gửi lệnh ngược lại backend để can thiệp phần cứng tức thời."*

### 3. Nếu Thầy hỏi Bạn Đăng:
> **Câu hỏi**: *"Ứng dụng di động do ai phụ trách? Làm sao em chứng minh hệ thống chịu tải được khi nhiều người cùng thuê nấm?"*  
> **Trả lời**: *"Thưa Thầy, em phụ trách phát triển ứng dụng di động Flutter độc lập (`mobile_app/`) và viết kịch bản kiểm thử tải đồng thời. Ứng dụng di động giúp khách hàng theo dõi khay nấm 24/7, xem camera trực tiếp và tua thước phim Timelapse 30 ngày để thấy nấm lớn từng ngày. Về kiểm thử tải, em đã viết file `load_test_concurrency.js` giả lập đồng thời 50 request cùng lúc nhắm vào một mã khay. Kết quả kiểm thử thực tế chứng minh chỉ duy nhất 1 request thành công, 49 request còn lại bị CSDL từ chối hợp lệ, chứng minh hệ thống vận hành cực kỳ vững chắc."*

### 4. Nếu Thầy hỏi Bạn Nguyễn Thanh Hiền:
> **Câu hỏi**: *"Em đóng góp gì về mặt kiểm thử và bảo mật cho hệ thống? Sàn giao dịch nấm hoạt động ra sao?"*  
> **Trả lời**: *"Thưa Thầy, em chịu trách nhiệm chính về An toàn bảo mật, kiểm thử BDD và phân hệ Sàn nông sản FaaS (`/marketplace`). Em đã thực hiện fuzzing dữ liệu với bộ chuỗi độc hại Big List of Naughty Strings (BLNS) để kiểm tra các lỗ hổng SQL Injection và XSS, đảm bảo toàn bộ tham số gửi vào CSDL đều được parameterized an toàn qua driver native. Em cũng viết kịch bản Cucumber kiểm thử luồng phân quyền JWT. Phân hệ Marketplace em xây dựng giúp khách hàng giải quyết bài toán đầu ra: sau khi nấm được trang trại thu hoạch, khách hàng có thể đăng ký bán lại ngay trên sàn với mức giá nông sản niêm yết minh bạch."*

### 5. Nếu Thầy hỏi Bạn Hoàng Huy:
> **Câu hỏi**: *"Em phụ trách phần nào trong CSDL? Chỉ số Index giúp hệ thống tối ưu như thế nào?"*  
> **Trả lời**: *"Thưa Thầy, em phụ trách phân hệ Quản trị buồng nuôi & người dùng cho Admin, đồng thời thực hiện đo lường tối ưu hóa chỉ mục (Indexing) trên CSDL. Bảng `TelemetryData` lưu trữ hàng triệu dòng dữ liệu cảm biến đo liên tục mỗi vài giây. Nếu không có chỉ mục phù hợp, câu lệnh vẽ đồ thị vi khí hậu 24h sẽ phải quét toàn bộ bảng (Table Scan), gây nghẽn CPU và mất vài giây. Em đã cùng nhóm tạo Non-Clustered Composite Index trên `(RoomId, RecordedAt DESC)` kèm mệnh đề `INCLUDE (Temperature, Humidity, CO2Level)`. Trong SSMS, kế hoạch thực thi chuyển hoàn toàn thành `Index Seek`, thời gian truy vấn giảm xuống chỉ còn dưới 10 mili-giây."*

---

## 🏆 KẾT LUẬN & CAM KẾT ĐÁNH GIÁ
* Cả 5 thành viên đều tham gia tích cực, phối hợp chặt chẽ từ khâu phân tích bài toán, thiết kế CSDL, lập trình backend/frontend/mobile cho đến kiểm thử bảo mật và tối ưu hóa hệ thống.
* 100% mã nguồn và tài liệu đều có file minh chứng rõ ràng trong repository, sẵn sàng trình chiếu và chạy trực tiếp trước hội đồng.
