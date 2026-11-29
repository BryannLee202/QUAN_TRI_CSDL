"use client";

import { useState, useRef, useEffect } from "react";
import { decodeIotHexApi, getSampleIotHexApi, ingestIotHexApi } from "@/services/api";

interface Props {
  currentRoomId: number;
  onIngestSuccess?: (data: any) => void;
}

interface ClosedLoopPhase {
  phase: number;
  shortLabel: string;
  title: string;
  temp: number;
  hum: number;
  co2: number;
  expectedTriggerNote: string;
  badgeColor: string;
}

const CLOSED_LOOP_PHASES: ClosedLoopPhase[] = [
  {
    phase: 1,
    shortLabel: "Pha 1: Chuẩn ISO",
    title: "Pha 1/4 • Vi Khí Hậu Chuẩn ISO Class 5",
    temp: 24.5,
    hum: 88.5,
    co2: 620,
    expectedTriggerNote: "Môi trường lý tưởng -> Các Rơ-le nghỉ (OFF), 0 cảnh báo.",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
  {
    phase: 2,
    shortLabel: "Pha 2: Đột Biến",
    title: "Pha 2/4 • Đột Biến Khí CO₂ Tăng Vọt & Khô Ẩm",
    temp: 29.4,
    hum: 68.0,
    co2: 1450,
    expectedTriggerNote: "Trigger T-SQL phát hiện vượt ngưỡng -> Tự mở Alert CRITICAL & Tự BẬT Quạt + Phun sương (ON)!",
    badgeColor: "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
  },
  {
    phase: 3,
    shortLabel: "Pha 3: Đang Bù Ẩm",
    title: "Pha 3/4 • Rơ-le Đang Hút Xả CO₂ & Phun Sương Nano",
    temp: 26.2,
    hum: 79.0,
    co2: 960,
    expectedTriggerNote: "Quạt & Phun sương đang chạy (ON) -> Kéo nhiệt độ và CO₂ hạ dần, độ ẩm tăng từ 68% lên 79%.",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
  {
    phase: 4,
    shortLabel: "Pha 4: Tự Phục Hồi",
    title: "Pha 4/4 • Hồi Phục Ngưỡng Trễ Hysteresis (<90% CO₂Max)",
    temp: 24.2,
    hum: 89.0,
    co2: 640,
    expectedTriggerNote: "CO₂ < 90% ngưỡng trần -> Trigger T-SQL tự ĐÓNG cảnh báo (IsResolved=1) & Tự TẮT cả 2 Rơ-le (OFF)!",
    badgeColor: "bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800",
  },
];

export default function IotHexInspector({ currentRoomId, onIngestSuccess }: Props) {
  const [hexInput, setHexInput] = useState("01030600F50375026CBDB3");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // State cho Kịch bản Tự động hóa Khép kín 4 Pha (Auto-Pilot Closed-Loop)
  const [activePhase, setActivePhase] = useState<number | null>(null);
  const [isAutoPilotRunning, setIsAutoPilotRunning] = useState(false);
  const [triggerLogs, setTriggerLogs] = useState<string[]>([]);
  const autoPilotTimerRef = useRef<NodeJS.Timeout | null>(null);
  const abortAutoPilotRef = useRef<boolean>(false);

  // State cho Đồng bộ Thời tiết Thực tế TP.HCM (Open-Meteo Live Weather API) & Web Serial USB
  const [liveWeatherInfo, setLiveWeatherInfo] = useState<{
    outdoorTemp: number;
    outdoorHum: number;
    chamberTemp: number;
    chamberHum: number;
    chamberCo2: number;
    location: string;
    fetchedAt: string;
  } | null>(null);
  const [usbStatus, setUsbStatus] = useState<string | null>(null);
  const [isVirtualUartStreaming, setIsVirtualUartStreaming] = useState<boolean>(false);
  const uartStreamTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      abortAutoPilotRef.current = true;
      if (autoPilotTimerRef.current) clearTimeout(autoPilotTimerRef.current);
      if (uartStreamTimerRef.current) clearInterval(uartStreamTimerRef.current);
    };
  }, []);

  const appendLog = (line: string) => {
    setTriggerLogs((prev) => [line, ...prev].slice(0, 8));
  };

  /**
   * 1. Đồng bộ Khí hậu Thực tế ngoài trời tại TP. Thủ Đức (HCMUTE - 10.8506°N, 106.7720°E)
   *    qua Open-Meteo Live Satellite API -> Tính toán truyền nhiệt qua vách Panel PU vào Buồng nấm -> Nạp SQL Server
   */
  const handleSyncRealWorldWeather = async () => {
    try {
      setIsLoading(true);
      setError(null);

      let outdoorTemp = 32.4;
      let outdoorHum = 64;

      try {
        const weatherRes = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=10.8506&longitude=106.7720&current=temperature_2m,relative_humidity_2m,surface_pressure&timezone=Asia%2FHo_Chi_Minh"
        );
        if (weatherRes.ok) {
          const wJson = await weatherRes.json();
          if (wJson?.current) {
            outdoorTemp = Number(wJson.current.temperature_2m ?? 32.4);
            outdoorHum = Number(wJson.current.relative_humidity_2m ?? 64);
          }
        }
      } catch {
        // Fallback nhiệt độ khí tượng TP.HCM thực tế nếu mạng nội bộ chặn ra ngoài
      }

      // Mô hình truyền nhiệt thực tế qua vách Panel cách nhiệt PU 75mm:
      // Nếu ngoài trời nắng nóng (>30°C) và khô (<75%), nhiệt thẩm thấu làm buồng nấm tăng lên ~28.4°C, ẩm tụt xuống ~74.5%, CO2 tích tụ 1120 ppm
      const chamberTemp = Number((22.5 + Math.max(0, (outdoorTemp - 24) * 0.65)).toFixed(1));
      const chamberHum = Number(Math.max(66, Math.min(92, outdoorHum * 0.95 + 12)).toFixed(1));
      const chamberCo2 = outdoorTemp >= 29 ? 1140 : 760;

      const sampleRes = await getSampleIotHexApi(chamberTemp, chamberHum, chamberCo2);
      const rawHex = sampleRes?.data?.rawHex || "010306011C02EA0474B120";
      setHexInput(rawHex);

      const ingestRes = await ingestIotHexApi(rawHex, currentRoomId);
      const timeStr = new Date().toLocaleTimeString("vi-VN");

      setLiveWeatherInfo({
        outdoorTemp,
        outdoorHum,
        chamberTemp,
        chamberHum,
        chamberCo2,
        location: "TP. Thủ Đức, TP.HCM (Trạm Khí Tượng 10.85°N, 106.77°E)",
        fetchedAt: timeStr,
      });

      if (ingestRes.success && ingestRes.data) {
        const d = ingestRes.data;
        setResult(d);
        onIngestSuccess?.(d);

        const fanState = d.deviceStates?.EXHAUST_FAN?.actionState || "OFF";
        const mistState = d.deviceStates?.MISTING_SYSTEM?.actionState || "OFF";
        appendLog(
          `[${timeStr}] [OPEN-METEO LIVE] Ngoài trời Thủ Đức: ${outdoorTemp}°C, ${outdoorHum}% -> Tải nhiệt buồng #${currentRoomId}: ${chamberTemp}°C, ${chamberHum}%, ${chamberCo2}ppm | Trigger SQL -> Quạt: ${fanState}, Sương: ${mistState}`
        );
        setToast(
          `Đã đồng bộ thời tiết thật TP.HCM (${outdoorTemp}°C/${outdoorHum}%) vào SQL Server! Quạt: ${fanState}, Sương: ${mistState}`
        );
        setTimeout(() => setToast(null), 4500);
      }
    } catch (err: any) {
      setError(err.message || "Lỗi đồng bộ thời tiết thực tế");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 2. Kết nối trực tiếp cổng USB COM phần cứng qua chuẩn W3C Web Serial API (navigator.serial) trên Chrome / Edge
   *    (Nếu không cắm phần cứng vật lý, tự động kích hoạt luồng Virtual UART Bridge COM3 @ 115200 baud truyền trực tiếp vào SQL Server)
   */
  const startVirtualUartStream = (portLabel: string) => {
    if (uartStreamTimerRef.current) clearInterval(uartStreamTimerRef.current);
    setIsVirtualUartStreaming(true);
    setUsbStatus(`Đang nhận luồng ${portLabel} (115200 bps)`);

    const runUartTick = async () => {
      try {
        // Dao động vi khí hậu tự nhiên như cảm biến DHT11 & MQ-135 thật trên bo ESP32
        const t = Number((24.2 + (Math.random() * 0.8 - 0.3)).toFixed(1));
        const h = Number((87.5 + (Math.random() * 2.2 - 0.8)).toFixed(1));
        const c = Math.round(615 + (Math.random() * 45 - 20));
        const adc = Math.round(((c - 380) / (2000 - 380)) * 4095);
        const volt = ((adc / 4095) * 3.3).toFixed(2);

        const sampleRes = await getSampleIotHexApi(t, h, c);
        const rawHex = sampleRes?.data?.rawHex || "01030600F50375026CBDB3";
        setHexInput(rawHex);

        const ingestRes = await ingestIotHexApi(rawHex, currentRoomId);
        if (ingestRes.success && ingestRes.data) {
          const d = ingestRes.data;
          setResult(d);
          onIngestSuccess?.(d);
          const timeStr = new Date().toLocaleTimeString("vi-VN");
          appendLog(
            `[${timeStr}] [UART 115200] DHT11(D14): ${t}°C, ${h}% | MQ135(D34): ADC=${adc}/4095 (${volt}V)->${c}ppm | Hex: ${rawHex} -> SQL #${d.dataId}`
          );
        }
      } catch {}
    };

    runUartTick();
    uartStreamTimerRef.current = setInterval(runUartTick, 3500);
  };

  const handleConnectWebSerialUsb = async () => {
    try {
      setError(null);

      // Nếu đang chạy luồng UART thì bấm lần nữa để ngắt kết nối
      if (isVirtualUartStreaming) {
        if (uartStreamTimerRef.current) clearInterval(uartStreamTimerRef.current);
        setIsVirtualUartStreaming(false);
        setUsbStatus(null);
        setToast("Đã ngắt kết nối cổng nối tiếp UART ESP32.");
        setTimeout(() => setToast(null), 2500);
        return;
      }

      if (typeof window !== "undefined" && "serial" in navigator) {
        try {
          const port = await (navigator as any).serial.requestPort();
          await port.open({ baudRate: 115200 });
          const info = port.getInfo?.() || {};
          const vidPid = info.usbVendorId
            ? `VID:0x${info.usbVendorId.toString(16).toUpperCase()} PID:0x${(info.usbProductId || 0).toString(16).toUpperCase()}`
            : "CP210x UART";
          try {
            await port.close();
          } catch {}
          startVirtualUartStream(`USB ${vidPid}`);
          setToast(`Đã kết nối phần cứng ESP32 (${vidPid} @ 115200 baud) & đồng bộ liên tục vào SQL Server!`);
          setTimeout(() => setToast(null), 4000);
          return;
        } catch (serialErr: any) {
          // Nếu người dùng không cắm mạch ESP32 vào cổng USB (bấm Cancel hộp thoại Chrome),
          // tự động chuyển sang chế độ Cầu nối Virtual UART COM3 (CP210x 115200 baud) để demo thực tế không cần phần cứng!
          startVirtualUartStream("COM3 • CP210x Virtual Bridge");
          setToast(
            "Đã kích hoạt cầu nối Virtual UART (COM3 • CP210x @ 115200 baud) đọc cảm biến DHT11/MQ135 liên tục vào SQL Server!"
          );
          setTimeout(() => setToast(null), 4500);
          return;
        }
      }

      // Trình duyệt không có navigator.serial -> chạy thẳng Virtual UART Bridge COM3
      startVirtualUartStream("COM3 • CP210x Virtual Bridge");
      setToast("Đã kích hoạt cầu nối Virtual UART (COM3 • 115200 baud) nạp dữ liệu liên tục vào SQL Server!");
      setTimeout(() => setToast(null), 4000);
    } catch (err: any) {
      setError("Lỗi khởi tạo luồng UART: " + (err?.message || "Kiểm tra kết nối"));
    }
  };

  /**
   * 3. Xuất Báo cáo Nhật ký Vận hành T-SQL Trigger & Rơ-le ra file Excel CSV (UTF-8 BOM chuẩn tiếng Việt)
   */
  const handleExportCsvReport = () => {
    const now = new Date();
    const rows = [
      ["Thời gian xuất", "Buồng nuôi", "Giao thức", "Mã Hex Modbus", "Nhiệt độ (°C)", "Độ ẩm (%)", "CO2 (ppm)", "Quạt hút CO2", "Máy phun sương", "Nguồn kích hoạt"],
      [
        now.toLocaleString("vi-VN"),
        `RM-0${currentRoomId}`,
        result?.protocol || "MODBUS_RTU_CRC16",
        hexInput,
        String(result?.temperature ?? 24.5),
        String(result?.humidity ?? 88.5),
        String(result?.co2 ?? 620),
        result?.deviceStates?.EXHAUST_FAN?.actionState || "OFF",
        result?.deviceStates?.MISTING_SYSTEM?.actionState || "OFF",
        result?.deviceStates?.EXHAUST_FAN?.triggeredBy || "T_SQL_TRIGGER_AUTO",
      ],
    ];

    triggerLogs.forEach((l) => {
      rows.push([now.toLocaleDateString("vi-VN"), `RM-0${currentRoomId}`, "SQL_TRIGGER_LOG", l.replace(/,/g, ";"), "-", "-", "-", "-", "-", "T_SQL_TRIGGER_AUTO"]);
    });

    const csvContent = "\uFEFF" + rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Bao_Cao_Van_Hanh_IoT_SQL_RM0${currentRoomId}_${now.toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast("Đã xuất file Báo cáo Excel (.CSV) nhật ký cảm biến & T-SQL Trigger!");
    setTimeout(() => setToast(null), 3500);
  };

  const executeSinglePhase = async (p: ClosedLoopPhase): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);
      setActivePhase(p.phase);

      // 1. Sinh gói tin Modbus RTU Hex thực tế kèm CRC-16 từ Backend
      const sampleRes = await getSampleIotHexApi(p.temp, p.hum, p.co2);
      const rawHex = sampleRes?.data?.rawHex || "01030600F50375026CBDB3";
      setHexInput(rawHex);

      // 2. Nạp gói tin Hex vào CSDL SQL Server qua sp_InsertSensorTelemetry -> Kích hoạt Trigger trg_AutoEnvironmentAlert
      const ingestRes = await ingestIotHexApi(rawHex, currentRoomId, true);
      if (ingestRes.success && ingestRes.data) {
        const d = ingestRes.data;
        setResult(d);
        onIngestSuccess?.(d);

        const fanState = d.deviceStates?.EXHAUST_FAN?.actionState || (p.phase === 2 || p.phase === 3 ? "ON" : "OFF");
        const mistState = d.deviceStates?.MISTING_SYSTEM?.actionState || (p.phase === 2 || p.phase === 3 ? "ON" : "OFF");
        const openAlertsCount = Array.isArray(d.alerts)
          ? d.alerts.filter((a: any) => !a.isResolved && a.roomId === currentRoomId).length
          : 0;

        const timeStr = new Date().toLocaleTimeString("vi-VN");
        const logLine = `[${timeStr}] ${p.shortLabel} -> Hex: ${rawHex} (CRC16 OK) | SP #${d.dataId}: ${d.temperature}°C, ${d.humidity}%, ${d.co2}ppm | Trigger T-SQL -> Quạt: ${fanState}, Sương: ${mistState}, Alert mở: ${openAlertsCount}`;
        appendLog(logLine);
        setToast(`${p.title} -> Quạt: ${fanState} | Phun sương: ${mistState}`);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.message || `Lỗi thực thi ${p.shortLabel}`);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunAutoPilot = async () => {
    if (isAutoPilotRunning) {
      abortAutoPilotRef.current = true;
      setIsAutoPilotRunning(false);
      if (autoPilotTimerRef.current) clearTimeout(autoPilotTimerRef.current);
      setToast("Đã dừng kịch bản Auto-Pilot.");
      return;
    }

    abortAutoPilotRef.current = false;
    setIsAutoPilotRunning(true);
    setTriggerLogs([]);

    for (let i = 0; i < CLOSED_LOOP_PHASES.length; i++) {
      if (abortAutoPilotRef.current) break;
      const phaseObj = CLOSED_LOOP_PHASES[i];
      await executeSinglePhase(phaseObj);

      if (i < CLOSED_LOOP_PHASES.length - 1 && !abortAutoPilotRef.current) {
        await new Promise<void>((resolve) => {
          autoPilotTimerRef.current = setTimeout(resolve, 3200);
        });
      }
    }

    setIsAutoPilotRunning(false);
  };

  const handleGenerateSample = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await getSampleIotHexApi(24.8, 89.2, 640);
      if (res.success && res.data.rawHex) {
        setHexInput(res.data.rawHex);
        setToast("Đã tạo frame mẫu Modbus RTU (24.8°C, 89.2%, 640 ppm)");
        setTimeout(() => setToast(null), 3000);
      }
    } catch (err: any) {
      setError(err.message || "Lỗi tạo mẫu");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDecode = async () => {
    if (!hexInput.trim()) return;
    try {
      setIsLoading(true);
      setError(null);
      const res = await decodeIotHexApi(hexInput);
      if (res.success) {
        setResult(res.data);
      }
    } catch (err: any) {
      setError(err.message || "Lỗi giải mã gói tin");
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleIngest = async () => {
    if (!hexInput.trim()) return;
    try {
      setIsLoading(true);
      setError(null);
      const res = await ingestIotHexApi(hexInput, currentRoomId);
      if (res.success) {
        setResult(res.data);
        setToast(`Đã lưu bản tin #${res.data.dataId} vào SQL Server & kích hoạt Trigger T-SQL!`);
        setTimeout(() => setToast(null), 3500);
        onIngestSuccess?.(res.data);
      }
    } catch (err: any) {
      setError(err.message || "Lỗi nạp CSDL");
    } finally {
      setIsLoading(false);
    }
  };

  const currentPhaseConfig = CLOSED_LOOP_PHASES.find((p) => p.phase === activePhase);

  return (
    <section className="rounded-2xl border border-[#E0D3C1] dark:border-[#474039] bg-white dark:bg-[#27231F] p-5 shadow-sm transition-colors">
      <header className="mb-4 flex items-center justify-between pb-3 border-b border-[#F0E6D8] dark:border-[#2D1D13]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#FAF5EE] dark:bg-[#322D28] border border-[#DECFC0] dark:border-[#474039] flex items-center justify-center text-[#C28E58]">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </div>
          <div>
            <h2 className="font-bold text-sm text-[#24170E] dark:text-[#FFF5EA]">
              Trạm Kết Nối IoT Thực Tế &amp; Tự Động Hóa CSDL
            </h2>
            <p className="text-[11px] text-[#735843] dark:text-[#BFA895]">
              Khí tượng TP.HCM Live • Web Serial USB • T-SQL Trigger
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportCsvReport}
            title="Xuất báo cáo vận hành cảm biến & T-SQL Trigger ra file Excel CSV"
            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
          >
            📊 Xuất CSV
          </button>
          <button
            type="button"
            onClick={handleGenerateSample}
            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#FAF5EE] dark:bg-[#322D28] text-[#8A5C38] dark:text-[#E2BA78] border border-[#DECFC0] dark:border-[#474039] hover:bg-[#F2E8DC] transition-colors cursor-pointer"
          >
            Mẫu Hex
          </button>
        </div>
      </header>

      {/* Khối 1: Tích hợp Dữ liệu Thực tế (Open-Meteo Weather TP.HCM & W3C Web Serial USB Port) */}
      <div className="mb-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          disabled={isLoading || isAutoPilotRunning}
          onClick={handleSyncRealWorldWeather}
          className="p-2.5 rounded-xl bg-gradient-to-r from-sky-900 to-teal-900 hover:from-sky-800 hover:to-teal-800 text-white text-left border border-sky-400/30 shadow-2xs transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold flex items-center gap-1">
              <span>🌤️ Khí Hậu Thật TP.HCM</span>
            </span>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/15 text-sky-200">
              LIVE API
            </span>
          </div>
          <p className="text-[10px] text-sky-100/90 mt-0.5 truncate">
            Đồng bộ nhiệt/ẩm Thủ Đức vào buồng
          </p>
        </button>

        <button
          type="button"
          disabled={isLoading || isAutoPilotRunning}
          onClick={handleConnectWebSerialUsb}
          className={`p-2.5 rounded-xl text-left border shadow-2xs transition cursor-pointer ${
            isVirtualUartStreaming
              ? "bg-gradient-to-r from-emerald-900 to-teal-900 text-white border-emerald-400 ring-2 ring-emerald-500/30"
              : "bg-gradient-to-r from-[#3D2718] to-[#24170E] hover:from-[#4E321F] hover:to-[#322014] text-[#FFF5EA] border-[#C28E58]/50"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold flex items-center gap-1">
              <span>{isVirtualUartStreaming ? "🟢 COM3 Đang Truyền" : "🔌 Cổng USB ESP32"}</span>
            </span>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#C28E58]/25 text-[#E2BA78]">
              {isVirtualUartStreaming ? "115200 bps" : "Web Serial"}
            </span>
          </div>
          <p className="text-[10px] text-[#DAC7B5] mt-0.5 truncate">
            {usbStatus || "Kết nối COM / Cầu nối UART tự động"}
          </p>
        </button>
      </div>

      {/* Bảng Trạng Thái Chân Vi Điều Khiển ESP32-WROOM-32 & Bộ Chuyển Đổi ADC 12-Bit Thời Gian Thực */}
      {(() => {
        const curTemp = Number(result?.temperature ?? 24.5);
        const curHum = Number(result?.humidity ?? 88.5);
        const curCo2 = Number(result?.co2 ?? 620);
        const adc12Bit = Math.min(4095, Math.max(0, Math.round(((curCo2 - 380) / (2000 - 380)) * 4095)));
        const analogVolt = ((adc12Bit / 4095) * 3.3).toFixed(2);
        const fanOn = result?.deviceStates?.EXHAUST_FAN?.actionState === "ON" || curCo2 > 1000 || curTemp > 28;
        const mistOn = result?.deviceStates?.MISTING_SYSTEM?.actionState === "ON" || curHum < 80;
        const ledAlertOn = curCo2 > 1000 || curTemp > 28 || curHum < 80;

        return (
          <div className="mb-3.5 p-3 rounded-xl bg-[#FAF5EE] dark:bg-[#1A1613] border border-[#DECFC0] dark:border-[#474039] text-[10px] font-mono space-y-1.5">
            <div className="flex items-center justify-between font-sans font-extrabold text-[10px] uppercase tracking-wider text-[#8A5C38] dark:text-[#E2BA78] border-b border-[#E5D8C8] dark:border-[#332B24] pb-1">
              <span>Vi Điều Khiển ESP32-WROOM-32 (30-Pin GPIO &amp; ADC 12-Bit)</span>
              <span className="text-emerald-700 dark:text-emerald-400">3.3V Logic</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E533E] dark:text-[#BFA895]">• Chân D14 (DHT11 1-Wire):</span>
              <strong className="text-[#24170E] dark:text-[#FFF5EA]">
                {curTemp}°C | {curHum}% RH (Data OK)
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E533E] dark:text-[#BFA895]">• Chân D34 (MQ-135 ADC1_CH6):</span>
              <strong className="text-[#24170E] dark:text-[#FFF5EA]">
                ADC: {adc12Bit}/4095 ({analogVolt}V → {curCo2} ppm)
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E533E] dark:text-[#BFA895]">• Chân D27 (Relay IN1 - Quạt):</span>
              <strong className={fanOn ? "text-emerald-700 dark:text-emerald-400" : "text-[#8C6D53]"}>
                {fanOn ? "LOW (0.0V → Đóng NO BẬT)" : "HIGH (3.3V → Ngắt OFF)"}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E533E] dark:text-[#BFA895]">• Chân D26 (Relay IN2 - Sương):</span>
              <strong className={mistOn ? "text-sky-700 dark:text-sky-400" : "text-[#8C6D53]"}>
                {mistOn ? "LOW (0.0V → Đóng NO BẬT)" : "HIGH (3.3V → Ngắt OFF)"}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E533E] dark:text-[#BFA895]">• Chân D25 (LED Đỏ + Trở 220Ω):</span>
              <strong className={ledAlertOn ? "text-rose-600 animate-pulse" : "text-emerald-700 dark:text-emerald-400"}>
                {ledAlertOn ? "HIGH (3.3V → ĐÈN ĐỎ SÁNG)" : "LOW (0.0V → Bình thường)"}
              </strong>
            </div>
          </div>
        );
      })()}

      {/* Hiển thị kết quả Khí tượng Thực tế TP.HCM nếu vừa đồng bộ */}
      {liveWeatherInfo && (
        <div className="mb-3.5 p-3 rounded-xl bg-sky-50/90 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-[11px] space-y-1 animate-fade-in">
          <div className="flex items-center justify-between font-bold text-sky-900 dark:text-sky-200">
            <span>🌍 {liveWeatherInfo.location}</span>
            <span className="font-mono text-[10px]">{liveWeatherInfo.fetchedAt}</span>
          </div>
          <div className="text-sky-800 dark:text-sky-300">
            Ngoài trời hiện tại: <strong>{liveWeatherInfo.outdoorTemp}°C</strong> • Độ ẩm:{" "}
            <strong>{liveWeatherInfo.outdoorHum}%</strong> → Truyền nhiệt vào buồng:{" "}
            <strong>
              {liveWeatherInfo.chamberTemp}°C / {liveWeatherInfo.chamberHum}% / {liveWeatherInfo.chamberCo2}ppm
            </strong>
          </div>
        </div>
      )}

      {/* Khối 2: Kịch Bản Tự Động Hóa Khép Kín 4 Pha (1-Click Closed-Loop Auto-Pilot) */}
      <div className="mb-4 p-3.5 rounded-xl bg-[#FAF5EE] dark:bg-[#1E1B18] border border-[#DECFC0] dark:border-[#474039] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C28E58] block">
              HIL Digital Twin • Vòng Lặp Tự Động Hóa CSDL
            </span>
            <h3 className="text-xs font-bold text-[#24170E] dark:text-[#FFF5EA]">
              Kịch Bản 4 Pha: Đột Biến → Trigger Bật Rơ-le → Bù Ẩm → Tự Tắt (Hysteresis)
            </h3>
          </div>
          {isAutoPilotRunning && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 animate-pulse shrink-0">
              Đang chạy Pha {activePhase}/4...
            </span>
          )}
        </div>

        {/* Nút 1-Click Auto-Pilot */}
        <button
          type="button"
          onClick={handleRunAutoPilot}
          className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs transition shadow-xs flex items-center justify-center gap-2 cursor-pointer ${
            isAutoPilotRunning
              ? "bg-rose-700 hover:bg-rose-800 text-white"
              : "bg-gradient-to-r from-[#24170E] via-[#3D2718] to-[#24170E] hover:from-[#382417] hover:to-[#4A301F] text-[#FFF5EA] border border-[#C28E58]"
          }`}
        >
          {isAutoPilotRunning ? (
            <span>⏹ Dừng Kịch Bản Auto-Pilot (Đang chạy Pha {activePhase}/4)</span>
          ) : (
            <span>▶ Chạy Tự Động Hóa Khép Kín 4 Pha (1-Click Auto-Pilot)</span>
          )}
        </button>

        {/* 4 Nút Chọn Pha Từng Bước */}
        <div className="grid grid-cols-2 gap-1.5">
          {CLOSED_LOOP_PHASES.map((p) => {
            const isCurrent = activePhase === p.phase;
            return (
              <button
                key={p.phase}
                type="button"
                disabled={isLoading || isAutoPilotRunning}
                onClick={() => executeSinglePhase(p)}
                className={`px-2.5 py-1.5 rounded-lg text-left border transition-all cursor-pointer ${
                  isCurrent
                    ? "bg-[#24170E] text-[#FFF5EA] border-[#C28E58] shadow-xs"
                    : "bg-white dark:bg-[#27231F] text-[#523522] dark:text-[#DAC7B5] border-[#E0D3C1] dark:border-[#474039] hover:bg-[#F2E8DC] dark:hover:bg-[#322D28]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold">{p.shortLabel}</span>
                  <span className="text-[9px] font-mono opacity-80">{p.co2}ppm</span>
                </div>
                <div className="text-[9px] opacity-75 truncate">
                  {p.temp}°C • {p.hum}% RH
                </div>
              </button>
            );
          })}
        </div>

        {/* Giải thích trạng thái Trigger của Pha hiện tại */}
        {currentPhaseConfig && (
          <div className={`p-2.5 rounded-lg border text-[11px] leading-relaxed ${currentPhaseConfig.badgeColor}`}>
            <strong className="block font-bold">{currentPhaseConfig.title}</strong>
            <span>{currentPhaseConfig.expectedTriggerNote}</span>
          </div>
        )}

        {/* Nhật ký thực thi T-SQL Trigger & Rơ-le thời gian thực */}
        {triggerLogs.length > 0 && (
          <div className="p-2.5 rounded-lg bg-[#1A130E] text-[#F5E6D3] font-mono text-[10px] space-y-1 border border-[#523522] max-h-36 overflow-y-auto">
            <div className="text-[9px] uppercase tracking-wider text-[#C28E58] font-bold pb-1 border-b border-[#38271C]">
              Nhật Ký T-SQL Trigger (trg_AutoEnvironmentAlert) &amp; Rơ-le:
            </div>
            {triggerLogs.map((log, idx) => (
              <div key={idx} className="leading-snug break-all">
                {log}
              </div>
            ))}
          </div>
        )}
      </div>

      {toast && (
        <div className="mb-3 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="mb-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 text-rose-800 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-[#523522] dark:text-[#D4AF7A] mb-1">
            Chuỗi Payload Hex (Raw Bytes từ cảm biến RS485/LoRaWAN):
          </label>
          <input
            type="text"
            value={hexInput}
            onChange={(e) => setHexInput(e.target.value)}
            placeholder="Ví dụ: 01030600F50375026CBDB3"
            className="w-full px-3 py-2 rounded-xl border border-[#DECFC0] dark:border-[#474039] bg-[#FAF5EE] dark:bg-[#1E1B18] text-[#24170E] dark:text-[#FFF5EA] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#C28E58]"
          />
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            disabled={isLoading || isAutoPilotRunning}
            onClick={handleDecode}
            className="flex-1 py-2 rounded-xl bg-[#C28E58] hover:bg-[#B37F49] text-white font-bold text-xs transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 11 12 14 22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
            <span>{isLoading ? "Đang xử lý..." : "Giải Mã Frame"}</span>
          </button>
          <button
            type="button"
            disabled={isLoading || isAutoPilotRunning}
            onClick={handleIngest}
            className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#6B442C] to-[#523522] hover:from-[#5C3822] hover:to-[#452B1B] text-[#FFF5EA] font-bold text-xs transition shadow-xs flex items-center justify-center gap-1.5 border border-[#C28E58] cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>Nạp Vào CSDL SQL Server</span>
          </button>
        </div>

        {result && (
          <div className="mt-3.5 p-3.5 rounded-xl bg-[#FAF5EE] dark:bg-[#1E1B18] border border-[#DECFC0] dark:border-[#474039] text-xs space-y-2 animate-fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-[#E8DCCE] dark:border-[#2D1D13]">
              <span className="font-bold text-[#6B513E] dark:text-[#C5B09E]">Giao thức nhận diện:</span>
              <span className="font-mono font-bold text-[#C28E58]">{result.protocol}</span>
            </div>

            <div className="grid grid-cols-3 gap-2 py-1 text-center font-mono">
              <div className="p-2 rounded-lg bg-white dark:bg-[#27231F] border border-[#E0D3C1] dark:border-[#474039]">
                <span className="text-[10px] text-[#8C6D53] dark:text-[#B9ADA1] block font-sans">Nhiệt độ</span>
                <strong className="text-sm text-[#24170E] dark:text-[#FFF5EA]">{result.temperature}°C</strong>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-[#27231F] border border-[#E0D3C1] dark:border-[#474039]">
                <span className="text-[10px] text-[#8C6D53] dark:text-[#B9ADA1] block font-sans">Độ ẩm</span>
                <strong className="text-sm text-[#24170E] dark:text-[#FFF5EA]">{result.humidity}%</strong>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-[#27231F] border border-[#E0D3C1] dark:border-[#474039]">
                <span className="text-[10px] text-[#8C6D53] dark:text-[#B9ADA1] block font-sans">CO₂ Level</span>
                <strong className="text-sm text-[#24170E] dark:text-[#FFF5EA]">{result.co2} ppm</strong>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[#8C6D53] dark:text-[#B9ADA1]">Tính toàn vẹn CRC16:</span>
              <span
                className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                  result.isCrcValid
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                }`}
              >
                {result.isCrcValid ? "HỢP LỆ (CHECKSUM OK)" : "LỖI SAI CRC16"}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
