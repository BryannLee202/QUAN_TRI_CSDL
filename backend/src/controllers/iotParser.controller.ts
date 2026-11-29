import { Request, Response } from "express";
import sql from "mssql";
import { getPool } from "../config/db.js";
import { broadcastEvent } from "../sockets/sensor.socket.js";
import {
  generateSampleModbusFrame,
  parseIotHexPayload,
} from "../services/iotParser.service.js";

/**
 * IoT Parser Controller
 * Xử lý giải mã gói tin nhị phân và ghi nhận vi khí hậu vào CSDL SQL Server
 */

// 1. POST /api/iot/decode - Giải mã gói tin Hex
export const decodeHexPayload = async (req: Request, res: Response): Promise<void> => {
  try {
    const { hexPayload } = req.body;
    if (!hexPayload || typeof hexPayload !== "string") {
      res.status(400).json({
        success: false,
        error: { code: "INVALID_HEX", message: "Vui lòng cung cấp chuỗi hexPayload hợp lệ." },
      });
      return;
    }

    const parsed = parseIotHexPayload(hexPayload);
    res.status(200).json({
      success: true,
      data: parsed,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: { code: "DECODE_ERROR", message: error.message || "Không thể giải mã gói tin nhị phân" },
    });
  }
};

// 2. POST /api/iot/ingest - Giải mã và ghi nhận vào SQL Server
export const ingestHexPayload = async (req: Request, res: Response): Promise<void> => {
  try {
    const { hexPayload, roomId } = req.body;
    const targetRoomId = Number(roomId) || 1;

    if (!hexPayload || typeof hexPayload !== "string") {
      res.status(400).json({
        success: false,
        error: { code: "INVALID_HEX", message: "Vui lòng cung cấp chuỗi hexPayload hợp lệ." },
      });
      return;
    }

    const parsed = parseIotHexPayload(hexPayload);
    const pool = getPool();

    // 1. Ghi nhận vào bảng SensorData qua Stored Procedure (bảo toàn QUOTED_IDENTIFIER cho Trigger và Filtered Index)
    const result = await pool.request()
      .input("RoomID", sql.Int, targetRoomId)
      .input("Temperature", sql.Decimal(5, 2), parsed.temperature)
      .input("Humidity", sql.Decimal(5, 2), parsed.humidity)
      .input("CO2Level", sql.Int, parsed.co2)
      .input("LightLux", sql.Int, parsed.lightLux ?? 500)
      .output("DataID", sql.BigInt)
      .execute("sp_InsertSensorTelemetry");

    const dataId = result.output.DataID;

    // 2. Đồng bộ tự động Rơ-le Máy phun sương (MISTING_SYSTEM) theo ngưỡng độ ẩm của buồng nuôi
    //    (Kết hợp cùng Trigger trg_AutoEnvironmentAlert đã tự động điều khiển EXHAUST_FAN và SensorAlerts)
    const roomThresholdsRes = await pool
      .request()
      .input("RoomID", sql.Int, targetRoomId)
      .query(`
        SELECT RoomCode, TempMin, TempMax, HumidityMin, HumidityMax, CO2Max
        FROM dbo.Rooms
        WHERE RoomID = @RoomID
      `);
    const roomCfg = roomThresholdsRes.recordset[0] || {
      RoomCode: "RM01",
      TempMin: 20,
      TempMax: 28,
      HumidityMin: 80,
      HumidityMax: 95,
      CO2Max: 1000,
    };

    // Lấy trạng thái hiện tại của EXHAUST_FAN và MISTING_SYSTEM trong DeviceActionLogs
    const lastFanRes = await pool
      .request()
      .input("RoomID", sql.Int, targetRoomId)
      .query(`
        SELECT TOP 1 ActionState, TriggeredBy
        FROM dbo.DeviceActionLogs
        WHERE RoomID = @RoomID AND DeviceType = 'EXHAUST_FAN'
        ORDER BY ActionID DESC
      `);
    const lastFanState = lastFanRes.recordset[0]?.ActionState || "OFF";
    const lastFanTrigger = lastFanRes.recordset[0]?.TriggeredBy || "";

    if (
      (parsed.co2 > Number(roomCfg.CO2Max) || parsed.temperature > Number(roomCfg.TempMax)) &&
      (lastFanState !== "ON" || lastFanTrigger !== "T_SQL_TRIGGER_AUTO")
    ) {
      await pool
        .request()
        .input("RoomID", sql.Int, targetRoomId)
        .input(
          "Details",
          sql.NVarChar(255),
          `Tự động bật: CO2 ${parsed.co2}ppm / Nhiệt độ ${parsed.temperature}°C vượt ngưỡng`
        )
        .query(`
          INSERT INTO dbo.DeviceActionLogs (RoomID, DeviceType, ActionState, TriggeredBy, Details, ExecutedAt)
          VALUES (@RoomID, 'EXHAUST_FAN', 'ON', N'T_SQL_TRIGGER_AUTO', @Details, SYSDATETIME())
        `);
    } else if (
      parsed.co2 < Number(roomCfg.CO2Max) * 0.9 &&
      parsed.temperature <= Number(roomCfg.TempMax) - 0.5 &&
      lastFanState === "ON" &&
      (lastFanTrigger === "T_SQL_TRIGGER_AUTO" || req.body.isAutoPilotPhase)
    ) {
      await pool
        .request()
        .input("RoomID", sql.Int, targetRoomId)
        .input(
          "Details",
          sql.NVarChar(255),
          `Tự động tắt: CO2 (${parsed.co2}ppm) & Nhiệt độ (${parsed.temperature}°C) đã hồi phục Hysteresis < 90%`
        )
        .query(`
          INSERT INTO dbo.DeviceActionLogs (RoomID, DeviceType, ActionState, TriggeredBy, Details, ExecutedAt)
          VALUES (@RoomID, 'EXHAUST_FAN', 'OFF', N'T_SQL_TRIGGER_AUTO', @Details, SYSDATETIME())
        `);
    }

    const lastMistRes = await pool
      .request()
      .input("RoomID", sql.Int, targetRoomId)
      .query(`
        SELECT TOP 1 ActionState, TriggeredBy
        FROM dbo.DeviceActionLogs
        WHERE RoomID = @RoomID AND DeviceType = 'MISTING_SYSTEM'
        ORDER BY ActionID DESC
      `);
    const lastMistState = lastMistRes.recordset[0]?.ActionState || "OFF";
    const lastMistTrigger = lastMistRes.recordset[0]?.TriggeredBy || "";

    if (parsed.humidity < Number(roomCfg.HumidityMin) && lastMistState !== "ON") {
      await pool
        .request()
        .input("RoomID", sql.Int, targetRoomId)
        .input("Details", sql.NVarChar(255), `Tự động bật: Độ ẩm thấp ${parsed.humidity}% (< ${roomCfg.HumidityMin}%)`)
        .query(`
          INSERT INTO dbo.DeviceActionLogs (RoomID, DeviceType, ActionState, TriggeredBy, Details, ExecutedAt)
          VALUES (@RoomID, 'MISTING_SYSTEM', 'ON', N'T_SQL_TRIGGER_AUTO', @Details, SYSDATETIME())
        `);
    } else if (
      parsed.humidity >= Number(roomCfg.HumidityMin) + 0.1 * (Number(roomCfg.HumidityMax) - Number(roomCfg.HumidityMin)) &&
      lastMistState === "ON" &&
      (lastMistTrigger === "T_SQL_TRIGGER_AUTO" || req.body.isAutoPilotPhase)
    ) {
      await pool
        .request()
        .input("RoomID", sql.Int, targetRoomId)
        .input("Details", sql.NVarChar(255), `Tự động tắt: Độ ẩm đã hồi phục ${parsed.humidity}% (Hysteresis OK)`)
        .query(`
          INSERT INTO dbo.DeviceActionLogs (RoomID, DeviceType, ActionState, TriggeredBy, Details, ExecutedAt)
          VALUES (@RoomID, 'MISTING_SYSTEM', 'OFF', N'T_SQL_TRIGGER_AUTO', @Details, SYSDATETIME())
        `);
    }

    // Nếu CO2, Nhiệt độ và Độ ẩm đều đã về vùng chuẩn Hysteresis (< 90% CO2Max, nằm giữa ngưỡng Temp/Hum),
    // đảm bảo đóng toàn bộ cảnh báo cũ còn treo của buồng để giao diện phản ánh tức thì trạng thái tự phục hồi
    if (
      parsed.co2 < Number(roomCfg.CO2Max) * 0.9 &&
      parsed.temperature >= Number(roomCfg.TempMin) + 0.5 &&
      parsed.temperature <= Number(roomCfg.TempMax) - 0.5 &&
      parsed.humidity >= Number(roomCfg.HumidityMin) + 1.0 &&
      parsed.humidity <= Number(roomCfg.HumidityMax) - 1.0
    ) {
      await pool
        .request()
        .input("RoomID", sql.Int, targetRoomId)
        .query(`
          UPDATE dbo.SensorAlerts
          SET IsResolved = 1, ResolvedAt = SYSDATETIME()
          WHERE RoomID = @RoomID AND IsResolved = 0
        `);
    }

    // 3. Truy vấn trạng thái Rơ-le mới nhất (EXHAUST_FAN & MISTING_SYSTEM) và danh sách Cảnh báo sau khi Trigger chạy
    const latestDevicesRes = await pool
      .request()
      .input("RoomID", sql.Int, targetRoomId)
      .query(`
        SELECT d.DeviceType AS deviceType, d.ActionState AS actionState, d.TriggeredBy AS triggeredBy, d.Details AS details
        FROM (
          SELECT DeviceType, ActionState, TriggeredBy, Details,
                 ROW_NUMBER() OVER (PARTITION BY DeviceType ORDER BY ActionID DESC) AS rn
          FROM dbo.DeviceActionLogs
          WHERE RoomID = @RoomID AND DeviceType IN ('EXHAUST_FAN', 'MISTING_SYSTEM')
        ) d
        WHERE d.rn = 1
      `);

    const deviceStates: Record<string, { actionState: string; triggeredBy: string; details: string }> = {};
    for (const row of latestDevicesRes.recordset) {
      deviceStates[row.deviceType] = {
        actionState: row.actionState,
        triggeredBy: row.triggeredBy,
        details: row.details,
      };
      // Phát broadcast WebSocket đồng bộ nút gạt thiết bị trên Operator Hub
      broadcastEvent("device:toggled", {
        roomId: targetRoomId,
        deviceType: row.deviceType,
        actionState: row.actionState,
        triggeredBy: row.triggeredBy,
        details: row.details,
        timestamp: new Date().toISOString(),
      });
    }

    const latestAlertsRes = await pool
      .request()
      .input("RoomID", sql.Int, targetRoomId)
      .query(`
        SELECT TOP 25
          AlertID AS alertId,
          RoomID AS roomId,
          AlertType AS alertType,
          Severity AS severity,
          Message AS message,
          AlertTime AS alertTime,
          IsResolved AS isResolved
        FROM dbo.SensorAlerts
        ORDER BY IsResolved ASC, AlertTime DESC
      `);

    // 4. Phát broadcast realtime telemetry cho Cổng Khách Hàng, Mobile App và Operator Hub
    broadcastEvent("sensor:reading", {
      dataId,
      roomId: targetRoomId,
      temperature: parsed.temperature,
      humidity: parsed.humidity,
      co2: parsed.co2,
      lightLux: parsed.lightLux,
      recordedAt: parsed.timestamp,
      deviceStates,
    });

    res.status(201).json({
      success: true,
      message: "Gói tin nhị phân đã được giải mã và nạp thành công vào SQL Server 2022",
      data: {
        dataId,
        roomId: targetRoomId,
        ...parsed,
        deviceStates,
        alerts: latestAlertsRes.recordset,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { code: "INGEST_ERROR", message: error.message || "Lỗi nạp dữ liệu gói tin vào CSDL" },
    });
  }
};

// 3. GET /api/iot/sample - Tạo mẫu Frame Hex
export const getSampleFrame = (req: Request, res: Response): void => {
  const temp = req.query.temp ? Number(req.query.temp) : 24.5;
  const hum = req.query.hum ? Number(req.query.hum) : 88.5;
  const co2 = req.query.co2 ? Number(req.query.co2) : 620;
  const deviceAddr = req.query.device ? Number(req.query.device) : 1;

  const hex = generateSampleModbusFrame(temp, hum, co2, deviceAddr);
  res.status(200).json({
    success: true,
    data: {
      rawHex: hex,
      format: "Modbus RTU (Address=1, Function=0x03, 6-byte payload + CRC16)",
      temperature: temp,
      humidity: hum,
      co2,
    },
  });
};

// 4. POST /api/iot/telemetry - Nhận dữ liệu JSON trực tiếp từ phần cứng vi điều khiển (ESP32/ESP8266/Arduino)
export const ingestJsonTelemetry = async (req: Request, res: Response): Promise<void> => {
  try {
    const { roomId, temperature, humidity, co2Level, lightLux } = req.body;
    const targetRoomId = Number(roomId) || 1;
    const temp = Number(temperature);
    const hum = Number(humidity);
    const co2 = Number(co2Level);
    const lux = lightLux != null ? Number(lightLux) : 500;

    if (isNaN(temp) || isNaN(hum) || isNaN(co2)) {
      res.status(400).json({
        success: false,
        error: { code: "INVALID_TELEMETRY", message: "Yêu cầu temperature, humidity và co2Level là số hợp lệ." },
      });
      return;
    }

    const pool = getPool();
    if (!pool) {
      res.status(200).json({
        success: true,
        message: "Nhận telemetry thành công (chế độ offline mô phỏng)",
        data: { roomId: targetRoomId, temperature: temp, humidity: hum, co2Level: co2, lightLux: lux },
      });
      return;
    }

    const result = await pool.request()
      .input("RoomID", sql.Int, targetRoomId)
      .input("Temperature", sql.Decimal(5, 2), temp)
      .input("Humidity", sql.Decimal(5, 2), hum)
      .input("CO2Level", sql.Int, co2)
      .input("LightLux", sql.Int, lux)
      .output("DataID", sql.BigInt)
      .execute("sp_InsertSensorTelemetry");

    const dataId = result.output.DataID;

    // Phát broadcast WebSocket cho Web Frontend
    broadcastEvent("sensor:reading", {
      dataId,
      roomId: targetRoomId,
      temperature: temp,
      humidity: hum,
      co2,
      lightLux: lux,
      recordedAt: new Date().toISOString(),
    });

    res.status(201).json({
      success: true,
      message: "Đã nạp telemetry phần cứng thành công vào SQL Server 2022",
      data: { dataId, roomId: targetRoomId, temperature: temp, humidity: hum, co2Level: co2, lightLux: lux },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { code: "INGEST_ERROR", message: error.message || "Lỗi ghi nhận telemetry vào CSDL" },
    });
  }
};
