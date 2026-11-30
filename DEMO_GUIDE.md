# 🍄 CẨM NANG HƯỚNG DẪN BẢO VỆ ĐỒ ÁN & KỊCH BẢN DEMO TỪ A TỚI Z
## ĐỀ ÁN: HỆ THỐNG QUẢN LÝ NUÔI TRỒNG NẤM THÔNG MINH TÍCH HỢP CHO THUÊ VÀ GIÁM SÁT TỪ XA (MUSHROOMCLOUD FAAS)
* **Môn học**: Hệ Quản Trị Cơ Sở Dữ Liệu (Microsoft SQL Server 2022 / T-SQL) & Lập Trình Ứng Dụng Web / Mobile
* **Tác giả & Chủ dự án**: **Lê Minh Tài** *(Trưởng nhóm)* cùng các thành viên: **Võ Duy Thịnh**, **Đăng**, **Nguyễn Thanh Hiền**, **Hoàng Huy**.
* **Phiên bản hệ thống**: v2.5.0 Production Ready (Full-stack Web + Flutter Mobile + IoT Modbus RTU Simulator)

---

## 📌 PHẦN 1: BẢN CHẤT DỮ LIỆU – GIẢI THÍCH TRUNG THỰC VỚI THẦY
Khi Thầy hỏi: *"Dữ liệu này từ đâu ra? Em có lắp cảm biến thật không hay là dữ liệu ảo?"*  
👉 **Hãy trả lời thành thật, minh bạch và đầy thuyết phục theo 4 nguồn dữ liệu chuẩn mực sau:**

1. **Dữ liệu Thời tiết & Môi trường TP.HCM (DỮ LIỆU THẬT 100%)**:
   - Tích hợp trực tiếp từ dịch vụ khí tượng vệ tinh toàn cầu **Open-Meteo API** (`https://api.open-meteo.com`).
   - Tọa độ địa lý cài đặt chuẩn xác tại: **Khu Công Nghệ Cao / TP. Thủ Đức, TP.HCM** (`10.8506°N, 106.7720°E`).
   - Nhiệt độ ngoài trời (28-34°C), Độ ẩm không khí và Bức xạ mặt trời được cập nhật thời gian thực vào bảng so sánh chênh lệch giữa môi trường tự nhiên và môi trường buồng sạch khép kín (Cleanroom).
2. **Dữ liệu Giao thức Cảm biến IoT (DỮ LIỆU MÔ PHỎNG PHẦN CỨNG CHUẨN CÔNG NGHIỆP - HIL DIGITAL TWIN)**:
   - Vì điều kiện phòng thí nghiệm chưa thể triển khai buồng lạnh công nghiệp 24/7, nhóm đã xây dựng **Trạm Giả Lập Phần Cứng HIL (Hardware-in-the-Loop Digital Twin)**.
   - Dữ liệu vi khí hậu (Nhiệt độ phòng lạnh, Độ ẩm hạt nano, Nồng độ CO₂) được đóng gói theo đúng **khung nhị phân Modbus RTU 11 bytes** tiêu chuẩn công nghiệp kèm mã kiểm tra đa thức **CRC-16**.
   - Hỗ trợ **Web Serial API** trên Google Chrome / Microsoft Edge: Khi cắm kit ESP32 / Arduino qua cổng USB (COM port), hệ thống sẽ đọc trực tiếp tín hiệu ADC 12-bit từ cổng nối tiếp UART đưa thẳng vào trang web.
3. **Dữ liệu Cảnh Báo & Điều Khiển Thiết Bị (LOGIC CSDL T-SQL THẬT 100%)**:
   - Khi dữ liệu cảm biến được nạp vào bảng `TelemetryData`, **T-SQL DML Trigger `trg_AutoEnvironmentAlert`** chạy tự động 100% bên trong SQL Server Engine.
   - Nếu CO₂ vượt ngưỡng (> 1000 ppm) hoặc độ ẩm tụt (< 80%), Trigger tự động sinh dòng cảnh báo vào bảng `TelemetryAlerts` và phát tín hiệu chuyển trạng thái rơ-le trong bảng `DeviceStates` sang `AUTO_ON`.
   - Có tích hợp thuật toán **Vùng trễ Hysteresis 10%** (chỉ tắt quạt khi CO₂ giảm sâu xuống dưới 900 ppm) để bảo vệ rơ-le không bị đóng ngắt liên tục.
4. **Dữ liệu Giao Dịch Thuê Khay & Thu Hoạch (GIAO DỊCH CSDL THẬT 100% - ACID)**:
   - Mọi đơn đặt thuê khay nấm, thanh toán cọc và xuất bán đều được xử lý qua Stored Procedure `sp_CreateRentalOrder` và `sp_HarvestTray`.
   - Đảm bảo 100% tính nguyên tử, nhất quán, cô lập và bền vững (**ACID**) với cơ chế khóa dòng `UPDLOCK, ROWLOCK` ở mức cô lập `SERIALIZABLE`, ngăn chặn tuyệt đối tình trạng 2 khách hàng đặt trùng 1 khay (Race condition / Overbooking).

---

## 🎯 PHẦN 2: YÊU CẦU ĐỀ TÀI (REQUIREMENTS) & MỨC ĐỘ HOÀN THÀNH (%)

### 1. Yêu Cầu Đề Tài (Requirements):
* **Nghiệp vụ cốt lõi**:
  - Quản lý buồng nấm vô trùng, các kệ tầng và từng khay nuôi độc lập.
  - Cung cấp dịch vụ **Farm as a Service (FaaS)**: Khách hàng chọn gói nấm (Bào ngư, Linh chi, Hầu thủ, Đông trùng hạ thảo), chọn vị trí khay và thuê theo chu kỳ (30 đến 90 ngày).
  - Giám sát từ xa qua camera PTZ, biểu đồ vi khí hậu và thước phim Timelapse nấm lớn từng ngày.
  - Tự động hóa buồng nuôi: Điều khiển quạt hút CO₂, máy phun sương siêu âm và cảnh báo khi môi trường vượt ngưỡng.
  - Thu hoạch nông sản và cấp mã QR truy xuất nguồn gốc số chuẩn VietGAP.
* **Yêu cầu kỹ thuật CSDL nâng cao (Trọng tâm điểm 10/10 môn CSDL)**:
  - Thiết kế lược đồ chuẩn hóa 3NF, toàn vẹn khóa chính - khóa ngoại.
  - Sử dụng Stored Procedures, Views, Triggers, Functions.
  - Xử lý các vấn đề đồng thời: *Lost Update, Dirty Read, Non-Repeatable Read, Phantom Read*.
  - Tối ưu hóa chỉ mục (Indexing) và phân tích Kế hoạch thực thi (Execution Plan).
  - Phân quyền người dùng theo vai trò (Role-Based Access Control - RBAC).

### 2. Mức Độ Hoàn Thành So Với Yêu Cầu:
| Hạng mục cam kết | Trạng thái | Đánh giá hoàn thành | Ghi chú minh chứng |
|:---|:---:|:---:|:---|
| **Lược đồ CSDL chuẩn 3NF (14 bảng)** | Đạt 100% | Hoàn tất | `database/01_schema.sql` |
| **Thủ tục lưu trữ T-SQL & Giao dịch ACID** | Đạt 100% | Hoàn tất | `sp_CreateRentalOrder`, `sp_HarvestTray`, `sp_BulkUpdateSensorTelemetry` |
| **Trigger tự động hóa vi khí hậu & Hysteresis** | Đạt 100% | Hoàn tất | `trg_AutoEnvironmentAlert` trên bảng `TelemetryData` |
| **Chỉ mục tối ưu & Execution Plan SSMS** | Đạt 100% | Hoàn tất | Clustered + Composite Non-Clustered Indexes |
| **Backend REST API & Swagger Documentation** | Đạt 100% | Hoàn tất | Node.js / Express TypeScript, Swagger tại `/api-docs` |
| **Realtime WebSocket Hub** | Đạt 100% | Hoàn tất | Socket.io đẩy telemetry & alert tức thì |
| **Frontend Web Responsive & Three.js 3D** | Đạt 100% | Hoàn tất | Next.js 14 App Router, mô hình buồng kính lập phương 3D |
| **Phân quyền đa vai trò (RBAC 3 Roles)** | Đạt 100% | Hoàn tất | `Admin`, `Operator`, `Customer` phân tách giao diện tuyệt đối |
| **Ứng dụng Di Động (Mobile App Đồng Hành)** | **Vượt chỉ tiêu (+30%)** | Hoàn tất | Cả 2 bản: React Native Expo (`mobile/`) & Flutter (`mobile_app/`) |
| **Tích hợp IoT Thực Tế (Weather API & Web Serial)** | **Vượt chỉ tiêu (+20%)** | Hoàn tất | Open-Meteo TP.HCM Live API + Web Serial USB ESP32 |

👉 **TỔNG KẾT MỨC ĐỘ HOÀN THÀNH: 150% (Đạt 100% toàn bộ yêu cầu cốt lõi của đề tài + Phát triển thêm Mobile App và trạm IoT đa nền tảng).**

---

## 🗄️ PHẦN 3: CSDL LƯU TRỮ NHƯ THẾ NÀO & HƯỚNG DẪN MỞ KIỂM TRA

### 1. Cấu Trúc Bảng CSDL Chuẩn Hóa:
Hệ thống gồm **14 bảng quan hệ** chặt chẽ:
1. `Users`: Tài khoản người dùng (ID, Họ tên, Email, Mật khẩu băm Bcrypt, SĐT, Trạng thái).
2. `Roles`: Danh mục vai trò hệ thống (`Admin`, `Operator`, `Customer`).
3. `UserRoles`: Bảng kết hợp N-N phân quyền người dùng.
4. `Rooms`: Thông tin buồng nuôi vô trùng (Tên buồng, Loại nấm chuyên dụng, Sức chứa, Kích thước).
5. `CultivationTrays`: Vị trí khay vật lý (Mã khay: `R01-001`, Kệ số, Tầng số, Trạng thái: `AVAILABLE`, `OCCUPIED`, `MAINTENANCE`, `ALERT`).
6. `MushroomSpecies`: Danh mục các giống nấm (Bào ngư xám, Hoàng kim, Linh chi, Hầu thủ, Đông trùng hạ thảo, ngưỡng nhiệt/ẩm/CO₂ tối ưu).
7. `RentalPackages`: Gói dịch vụ FaaS (Thời hạn nuôi, Đơn giá thuê, Cam kết sản lượng tối thiểu).
8. `RentalOrders`: Hợp đồng thuê khay của khách hàng (Ngày bắt đầu, Ngày dự kiến thu hoạch, Tổng tiền, Trạng thái).
9. `OrderDetails`: Chi tiết từng khay nấm trong hợp đồng thuê.
10. `TelemetryData`: Dữ liệu chuỗi thời gian từ cảm biến (Nhiệt độ, Độ ẩm, CO₂, Cường độ sáng, Thời điểm ghi).
11. `TelemetryAlerts`: Cảnh báo vi khí hậu tự động sinh từ Trigger CSDL (Loại cảnh báo, Ngưỡng vượt, Trạng thái xử lý).
12. `ActuatorDevices`: Thiết bị phần cứng buồng nuôi (Quạt thông gió, Máy phun sương, Đèn quang phổ, Giàn sưởi).
13. `DeviceStates`: Trạng thái rơ-le thiết bị (Bật/Tắt, Chế độ tự động hay thủ công, Lần cập nhật cuối).
14. `HarvestRecords`: Biên bản thu hoạch nấm (Khối lượng thực tế, Đánh giá chất lượng, Mã QR VietGAP).

### 2. Hướng Dẫn Mở Xem Trực Tiếp Trên SQL Server Management Studio (SSMS):
1. **Bước 1**: Mở phần mềm **SQL Server Management Studio (SSMS)**.
2. **Bước 2**: Tại cửa sổ *Connect to Server*:
   - Server name: `localhost` hoặc `localhost\SQLEXPRESS01` (hoặc `.` / `(local)`).
   - Authentication: Chọn **Windows Authentication** hoặc **SQL Server Authentication** (Tài khoản `sa`).
   - Bấm **Connect**.
3. **Bước 3**: Mở nhánh **Databases** ở cây thư mục bên trái -> Chọn cơ sở dữ liệu: **`MushroomFarmDB`**.
4. **Bước 4**: Bấm nút **New Query** trên thanh công cụ và chạy các câu lệnh kiểm tra nhanh sau:
```sql
-- 1. Xem danh sách các khay nấm và trạng thái thực tế
SELECT TrayCode, RoomId, RackNumber, TierNumber, Status 
FROM CultivationTrays 
ORDER BY TrayCode;

-- 2. Xem các đơn thuê khay của khách hàng
SELECT o.OrderId, u.FullName, o.StartDate, o.ExpectedHarvestDate, o.Status, o.TotalAmount
FROM RentalOrders o
JOIN Users u ON o.UserId = u.UserId;

-- 3. Xem các cảnh báo vi khí hậu mới nhất sinh ra từ Trigger
SELECT TOP 10 AlertId, RoomId, AlertType, TriggerValue, ThresholdValue, Severity, IsResolved, CreatedAt
FROM TelemetryAlerts
ORDER BY CreatedAt DESC;

-- 4. Kiểm tra Stored Procedure chống đặt trùng khay
EXEC sp_helptext 'sp_CreateRentalOrder';

-- 5. Kiểm tra Trigger tự động kích hoạt thiết bị
EXEC sp_helptext 'trg_AutoEnvironmentAlert';
```

---

## 👥 PHẦN 4: HỆ THỐNG CÓ MẤY ROLE & PHẠM VI QUYỀN HẠN (RBAC)

Hệ thống phân tách nghiêm ngặt **3 Vai Trò (Roles)** độc lập:
1. **Admin (Quản Trị Viên Hệ Thống)**:
   - **Tài khoản demo**: `admin@mushroomcloud.test` / Mật khẩu: `Password123@`
   - **Quyền hạn**: Toàn quyền cấu hình trang trại; Thêm/sửa/xóa buồng nuôi (`/api/admin/rooms`); Quản lý tài khoản người dùng và phân quyền (`/api/admin/users`); Xem báo cáo tài chính, tổng doanh thu và tỷ lệ lấp đầy khay nuôi.
2. **Operator (Kỹ Thuật Viên Vận Hành Trang Trại)**:
   - **Tài khoản demo**: `operator1@mushroomcloud.test` / Mật khẩu: `Password123@`
   - **Quyền hạn**: Truy cập Trung tâm Điều hành (`/operator`); Điều khiển cưỡng bức rơ-le thiết bị phần cứng (Quạt hút CO₂, Máy phun sương); Quản lý ma trận khay, chuyển trạng thái khay sang bảo trì hoặc vệ sinh; Tiếp nhận và xử lý các cảnh báo vi khí hậu.
3. **Customer (Khách Hàng Thuê Khay Nấm)**:
   - **Tài khoản demo**: `customer1@mushroomcloud.test` / Mật khẩu: `Password123@`
   - **Quyền hạn**: Xem danh mục giống nấm và bảng giá thuê FaaS; Thuê khay nấm trực tuyến; Truy cập Dashboard cá nhân (`/khay-cua-toi`); Giám sát nấm qua Camera 4K (3 góc quay quang học) và Thước tua Timelapse 30 ngày; Bấm yêu cầu thu hoạch và nhận chứng nhận VietGAP số; Ký gửi nấm lên Sàn nông sản (`/marketplace`).

---

## 🔌 PHẦN 5: DANH SÁCH ENDPOINTS REST API CHÍNH (BACKEND CONTRACT)

Toàn bộ API được xây dựng theo chuẩn RESTful tại tiền tố `/api`:

| Phân hệ | Phương thức | Endpoint | Chức năng & Tham số | Quyền truy cập |
|:---|:---:|:---|:---|:---:|
| **Xác thực** | `POST` | `/api/auth/login` | Đăng nhập hệ thống, cấp Access Token & Refresh Token | Công khai |
| | `POST` | `/api/auth/register` | Đăng ký tài khoản khách hàng mới | Công khai |
| | `GET` | `/api/auth/profile` | Lấy thông tin cá nhân của phiên đăng nhập hiện tại | Yêu cầu Token |
| **Khách hàng** | `GET` | `/api/rentals/my-trays` | Lấy danh sách khay nấm đang thuê của người dùng | Khách hàng |
| | `POST` | `/api/rentals/order` | Đặt thuê khay nấm mới (gọi SP `sp_CreateRentalOrder`) | Khách hàng |
| | `POST` | `/api/rentals/harvest` | Gửi yêu cầu thu hoạch khay nấm (gọi SP `sp_HarvestTray`) | Khách hàng |
| | `GET` | `/api/rentals/timelapse/:trayId` | Lấy danh sách ảnh tiến trình sinh trưởng theo ngày | Khách hàng |
| **Điều hành** | `GET` | `/api/operator/rooms` | Lấy trạng thái vi khí hậu và ma trận khay tất cả các buồng | Kỹ thuật viên / Admin |
| | `POST` | `/api/operator/actuator` | Điều khiển bật/tắt thiết bị buồng nuôi (`deviceId`, `action`) | Kỹ thuật viên / Admin |
| | `GET` | `/api/operator/alerts` | Lấy danh sách cảnh báo vi khí hậu chưa xử lý | Kỹ thuật viên / Admin |
| | `POST` | `/api/operator/alerts/resolve`| Tiếp nhận và đóng cảnh báo sự cố | Kỹ thuật viên / Admin |
| **Cảm biến** | `POST` | `/api/sensors/telemetry` | Nạp dữ liệu cảm biến định kỳ (gọi SP `sp_BulkUpdateSensorTelemetry`)| Hệ thống / IoT Hub |
| | `GET` | `/api/sensors/history/:roomId`| Lấy chuỗi lịch sử vi khí hậu 24h phục vụ vẽ đồ thị Chart.js | Mọi người dùng |
| **Quản trị** | `GET/POST`| `/api/admin/rooms` | Lấy danh sách và tạo buồng nuôi mới kèm ngưỡng cảnh báo | Admin |
| | `PUT/DEL`| `/api/admin/rooms/:id` | Cập nhật ngưỡng vi khí hậu hoặc xóa buồng | Admin |
| | `GET/PUT` | `/api/admin/users` | Quản trị danh sách người dùng và thay đổi vai trò | Admin |

*(Khám phá tài liệu Swagger tương tác trực tiếp tại: `http://localhost:5000/api-docs`)*

---

## 💻 PHẦN 6: CÔNG NGHỆ SỬ DỤNG (TECH STACK) & ĐIỂM NỔI BẬT

* **Hệ Quản Trị CSDL**: Microsoft SQL Server 2022 Enterprise / Express, ngôn ngữ lập trình T-SQL, công cụ SSMS & Azure Data Studio.
* **Tầng Backend**: Node.js v20+, Express Framework với TypeScript, Microsoft Native Driver `mssql`, Socket.io Realtime, Bcrypt, JsonWebToken.
* **Tầng Frontend**: Next.js 14 (React 18, App Router), Tailwind CSS, Lucide Icons, Chart.js / Recharts, Three.js (@react-three/fiber) cho không gian 3D.
* **Tầng Mobile App**: 
  - Phiên bản React Native Expo (`mobile/`): Đa nền tảng iOS & Android.
  - Phiên bản Flutter (`mobile_app/`): Lập trình với Dart, kiến trúc phân tầng Service & Provider mượt mà.
* **Giao Thức IoT & Truyền Thông**: Modbus RTU Binary Hex Protocol qua UART, Web Serial API trên trình duyệt, API thời tiết Open-Meteo.
* **Kiểm Thử & Đóng Gói**: Kịch bản T-SQL Test Runner, Fuzzing BLNS, BDD Cucumber Gherkin, Docker & Docker Compose.

---

## 🎬 PHẦN 7: KỊCH BẢN DEMO BẢO VỆ ĐỒ ÁN TỪNG BƯỚC (STEP-BY-STEP DEMO SCRIPT)

### BƯỚC 1: Khởi Động Hệ Thống 1-Click (1 Phút)
1. Mở thư mục dự án `C:\Mushromm`.
2. Click đúp vào file **`Chay_He_Thong.bat`**.
3. Chỉ cho Thầy xem màn hình Console:
   - Hệ thống tự dọn dẹp port cũ nếu bị chiếm dụng.
   - SQL Server kết nối thành công qua Pool.
   - Backend API chạy tại cổng 5000 (`http://localhost:5000`).
   - Frontend Web Next.js chạy tại cổng 3000 (`http://localhost:3000`) và tự động mở trình duyệt.

### BƯỚC 2: Trình Diễn Cổng Khách Hàng (Customer Experience) (2 Phút)
1. Tại trang chủ `http://localhost:3000`:
   - Chỉ cho Thầy xem **Mô hình Buồng Nuôi 3D (Three.js)** có thể dùng chuột kéo xoay 360 độ, phóng to thu nhỏ.
   - Giới thiệu mô hình kinh doanh **Farm as a Service (FaaS)**: Khách hàng đô thị thuê khay nấm vô trùng, theo dõi qua camera từ xa.
2. Bấm nút **Đăng Nhập** -> Click nút **1-Click Đăng nhập Khách Hàng (`customer1`)**.
3. Chuyển vào trang **"Khay Của Tôi" (`/khay-cua-toi`)**:
   - Chỉ cho Thầy xem **Camera PTZ 4K** với 3 góc quay quang học: *Toàn cảnh buồng 120°, Cận cảnh macro 4K, Giàn kệ vô trùng*.
   - Kéo thanh trượt **Timelapse 30 Ngày**: Cho Thầy thấy nấm phát triển rõ rệt từ Ngày 1 (mạng sợi nấm ăn kín mùn cưa) -> Ngày 15 (mầm quả thể nứt nhú) -> Ngày 25 (tai nấm mở rộng) -> Ngày 30 (nấm trưởng thành sẵn sàng thu hoạch).
   - Chỉ vào bảng **Đồng bộ Thời tiết TP.HCM Live**: Nhiệt độ ngoài trời Thủ Đức 32°C so với môi trường lý tưởng trong buồng 24°C.
   - Bấm nút **"Thu Hoạch Nấm"** -> Hệ thống gọi Stored Procedure `sp_HarvestTray`, sinh **Chứng nhận VietGAP số** và mã QR truy xuất nguồn gốc.

### BƯỚC 3: Trình Diễn Trung Tâm Điều Hành Operator & Trigger CSDL (3 Phút - TRỌNG TÂM ĐIỂM 10)
1. Mở tab mới hoặc bấm chuyển sang tài khoản **Operator (`operator1`)** tại `http://localhost:3000/operator`:
   - Giới thiệu **Ma Trận Khay Nuôi (`TrayMatrix`)**: Các khay đang nuôi màu Xanh lá, các khay trống màu Trắng ngà (không còn bị nhầm lẫn hiển thị nấm), khay bảo trì màu Nâu.
2. Trình diễn **Vòng Lặp Tự Động Hóa 4 Pha (HIL Digital Twin)**:
   - Bấm nút **"Chạy Tự Động Hóa Khép Kín 4 Pha (1-Click Auto-Pilot)"**:
     + **Pha 1 (Chuẩn ISO)**: Vi khí hậu ổn định (24.5°C, 88.5% RH, 620 ppm CO₂), quạt và máy phun sương ở trạng thái nghỉ.
     + **Pha 2 (Đột Biến Vi Khí Hậu)**: Giả lập nấm hô hấp mạnh làm nồng độ CO₂ vọt lên **1450 ppm** (> ngưỡng 1000 ppm).
     + **Phân tích CSDL**: Chỉ cho Thầy thấy trên màn hình: **T-SQL Trigger `trg_AutoEnvironmentAlert` lập tức kích hoạt trong SQL Server**, tự động bật công tắc **Quạt hút CO₂ sang trạng thái ĐANG BẬT** và bắn cảnh báo màu đỏ lên hộp tin `AlertFeed`.
     + **Pha 3 & Pha 4 (Bù Ẩm & Tự Phục Hồi Hysteresis)**: Quạt hút đẩy khí độc ra ngoài, máy phun sương nano kích hoạt bù ẩm. Khi CO₂ hạ xuống dưới 900 ppm (< 90% ngưỡng tối đa theo thuật toán trễ Hysteresis), hệ thống **tự động tắt quạt** an toàn.

### BƯỚC 4: Trình Diễn Khả Năng Chống Race Condition Trong CSDL (1 Phút)
1. Mở PowerShell hoặc Terminal chạy kịch bản kiểm thử tải đồng thời:
   ```bash
   node tests/load_test_concurrency.js
   ```
2. Cho Thầy thấy kết quả trực tiếp trên Terminal:
   - 20 luồng đồng thời cùng gửi request thuê khay `R01-009`.
   - Đúng **1 request thành công (HTTP 200/201)**, 19 request còn lại nhận mã lỗi **HTTP 409 (Conflict - Khay đã có người thuê)**.
   - Mở SSMS xác nhận khay chỉ thuộc về đúng 1 hợp đồng duy nhất, chứng minh khóa dòng `UPDLOCK, ROWLOCK` hoạt động hoàn hảo!

---

## 🏆 KẾT LUẬN TỰ TIN TRƯỚC HỘI ĐỒNG
Khi kết thúc phần trình bày, Trưởng nhóm Lê Minh Tài hãy chốt lại bằng câu nói ngắn gọn và đầy bản lĩnh:
> *"Kính thưa Thầy và Hội đồng, dự án MushroomCloud không dừng lại ở một trang web giao diện thông thường, mà là một hệ thống FaaS hoàn chỉnh kết hợp giữa kỹ thuật quản trị CSDL chuyên sâu trên Microsoft SQL Server 2022, luồng xử lý giao dịch ACID có khóa dòng chống tranh chấp, Trigger tự động hóa vi khí hậu và ứng dụng di động 24/7. Nhóm em đã nỗ lực hoàn thành 100% yêu cầu kỹ thuật và kính mong nhận được những góp ý quý báu từ Thầy để hoàn thiện sản phẩm tốt hơn nữa!"*
