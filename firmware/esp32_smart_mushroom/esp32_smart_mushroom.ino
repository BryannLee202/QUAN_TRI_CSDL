/*
 * ==============================================================================
 * DỰ ÁN NÔNG NGHIỆP THÔNG MINH SMARTMUSHROOM FAAS
 * Firmware ESP32 NodeMCU - Thu Thập Vi Khí Hậu & Điều Khiển Tự Động
 * Tác giả: LeMinhTai <leminhtai2222005@gmail.com>
 * ==============================================================================
 * Chân kết nối phần cứng chuẩn hóa (Khớp 100% với sơ đồ Breadboard):
 * - DHT11 (Nhiệt/Ẩm)      : Chân D4  (GPIO 4)
 * - MQ-135 (Khí độc/CO2)  : Chân D34 (GPIO 34 - ADC1_CH6)
 * - Relay 1 (Quạt gió)    : Chân D18 (GPIO 18) - Active LOW
 * - Relay 2 (Phun sương)  : Chân D19 (GPIO 19) - Active LOW
 * - LED Đỏ (Cảnh báo)     : Chân D21 (GPIO 21) - Active HIGH
 * ==============================================================================
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

// ----------------- CẤU HÌNH WIFI & MÁY CHỦ -----------------
const char* ssid     = "TEN_WIFI_CUA_BAN";       // Thay bằng tên Wi-Fi nhà bạn
const char* password = "MAT_KHAU_WIFI";          // Thay bằng mật khẩu Wi-Fi

// Địa chỉ IP máy tính chạy Backend SmartMushroom (IP Wi-Fi nội bộ)
const char* serverUrl = "http://192.168.1.152:5000/api/iot/telemetry";
const int ROOM_ID = 1;                           // ID Buồng nấm giám sát

// ----------------- CẤU HÌNH CHÂN PHẦN CỨNG -----------------
#define DHTPIN         4       // Chân DATA cảm biến DHT11 nối D4
#define DHTTYPE        DHT11   // Loại cảm biến DHT11
#define MQ135_PIN      34      // Chân A0 cảm biến MQ-135 nối D34 (ADC)
#define RELAY_FAN_PIN  18      // Kênh Rơ-le 1 điều khiển Quạt nối D18
#define RELAY_MIST_PIN 19      // Kênh Rơ-le 2 điều khiển Phun sương nối D19
#define LED_ALERT_PIN  21      // Đèn LED đỏ cảnh báo nối D21

// Relay module kích hoạt mức THẤP (LOW = BẬT, HIGH = TẮT)
#define RELAY_ON       LOW
#define RELAY_OFF      HIGH

DHT dht(DHTPIN, DHTTYPE);

unsigned long lastSendTime = 0;
const unsigned long sendInterval = 3000; // Gửi dữ liệu mỗi 3 giây

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\n==============================================");
  Serial.println("  SMARTMUSHROOM FAAS - ESP32 IOT NODE STARTING");
  Serial.println("==============================================");

  // Cấu hình chân Output
  pinMode(RELAY_FAN_PIN, OUTPUT);
  pinMode(RELAY_MIST_PIN, OUTPUT);
  pinMode(LED_ALERT_PIN, OUTPUT);

  // Mặc định ban đầu: Tắt thiết bị tải và đèn
  digitalWrite(RELAY_FAN_PIN, RELAY_OFF);
  digitalWrite(RELAY_MIST_PIN, RELAY_OFF);
  digitalWrite(LED_ALERT_PIN, LOW);

  // Khởi động cảm biến DHT11
  dht.begin();
  Serial.println("[OK] Đã khởi tạo cảm biến DHT11 và MQ-135.");

  // Kết nối Wi-Fi
  Serial.print("[WIFI] Đang kết nối tới Wi-Fi: ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);

  int retry = 0;
  while (WiFi.status() != WL_CONNECTED && retry < 25) {
    delay(500);
    Serial.print(".");
    retry++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[WIFI] KẾT NỐI THÀNH CÔNG!");
    Serial.print("[WIFI] Địa chỉ IP của ESP32: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n[WIFI] CHƯA KẾT NỐI ĐƯỢC (Chạy chế độ Offline tự điều khiển)");
  }
}

void loop() {
  unsigned long currentMillis = millis();

  // Đọc cảm biến mỗi 3 giây
  if (currentMillis - lastSendTime >= sendInterval) {
    lastSendTime = currentMillis;

    // 1. Đọc nhiệt độ và độ ẩm từ DHT11
    float humidity = dht.readHumidity();
    float temperature = dht.readTemperature();

    // 2. Đọc giá trị tương tự từ cảm biến khí MQ-135 (ADC 0..4095)
    int rawGas = analogRead(MQ135_PIN);
    // Tính toán ước lượng CO2 ppm từ điện áp tương tự
    int co2Ppm = map(rawGas, 0, 4095, 380, 2000);

    // Kiểm tra cảm biến có đọc được không (nếu lỗi thì dùng giá trị an toàn)
    if (isnan(humidity) || isnan(temperature)) {
      Serial.println("[LỖI] Không đọc được cảm biến DHT11! Kiểm tra lại chân D4.");
      temperature = 24.5;
      humidity = 85.0;
    }

    Serial.printf("\n[CẢM BIẾN] Nhiệt độ: %.1f°C | Độ ẩm: %.1f%% | Khí CO2: %d ppm (Raw: %d)\n", 
                  temperature, humidity, co2Ppm, rawGas);

    // 3. LOGIC TỰ ĐỘNG ĐIỀU KHIỂN CỤC BỘ (Edge Computing):
    bool fanActive = false;
    bool mistActive = false;
    bool alertActive = false;

    // Quạt thông gió: BẬT khi nhiệt độ > 27.5°C hoặc CO2 > 1000 ppm
    if (temperature > 27.5 || co2Ppm > 1000) {
      digitalWrite(RELAY_FAN_PIN, RELAY_ON);
      fanActive = true;
      Serial.println("  >> QUẠT THÔNG GIÓ: [BẬT] (Nhiệt độ cao hoặc CO2 cao)");
    } else {
      digitalWrite(RELAY_FAN_PIN, RELAY_OFF);
      Serial.println("  >> QUẠT THÔNG GIÓ: [TẮT]");
    }

    // Máy phun ẩm siêu âm: BẬT khi độ ẩm < 82%
    if (humidity < 82.0) {
      digitalWrite(RELAY_MIST_PIN, RELAY_ON);
      mistActive = true;
      Serial.println("  >> MÁY PHUN ẨM:    [BẬT] (Độ ẩm thấp cần bổ sung)");
    } else {
      digitalWrite(RELAY_MIST_PIN, RELAY_OFF);
      Serial.println("  >> MÁY PHUN ẨM:    [TẮT]");
    }

    // Đèn LED Đỏ: Bật nháy khi có bất thường vi khí hậu
    if (temperature > 29.0 || humidity < 70.0 || co2Ppm > 1200) {
      digitalWrite(LED_ALERT_PIN, HIGH);
      alertActive = true;
      Serial.println("  >> ĐÈN CẢNH BÁO:   [SÁNG - NGUY HIỂM]");
    } else {
      digitalWrite(LED_ALERT_PIN, LOW);
      Serial.println("  >> ĐÈN CẢNH BÁO:   [TẮT - BÌNH THƯỜNG]");
    }

    // 4. GỬI DỮ LIỆU TELEMETRY LÊN BACKEND SMARTMUSHROOM (HTTP POST JSON)
    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      http.begin(serverUrl);
      http.addHeader("Content-Type", "application/json");

      // Tạo chuỗi JSON Telemetry
      String jsonPayload = "{";
      jsonPayload += "\"roomId\":" + String(ROOM_ID) + ",";
      jsonPayload += "\"temperature\":" + String(temperature, 1) + ",";
      jsonPayload += "\"humidity\":" + String(humidity, 1) + ",";
      jsonPayload += "\"co2Level\":" + String(co2Ppm) + ",";
      jsonPayload += "\"lightLux\":550";
      jsonPayload += "}";

      int httpResponseCode = http.POST(jsonPayload);
      if (httpResponseCode > 0) {
        Serial.printf("[HTTP] Gửi telemetry thành công! Mã phản hồi: %d\n", httpResponseCode);
      } else {
        Serial.printf("[HTTP] Lỗi gửi telemetry: %s\n", http.errorToString(httpResponseCode).c_str());
      }
      http.end();
    }
  }
}
