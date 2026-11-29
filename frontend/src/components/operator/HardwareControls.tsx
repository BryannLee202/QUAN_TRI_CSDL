"use client";

import Switch from "./Switch";
import type { DeviceState } from "./types";

export const DEVICES = [
  {
    type: "EXHAUST_FAN",
    label: "Quạt hút khí CO₂",
    hint: "Lưu chuyển luồng khí sạch và xả CO₂ dư thừa",
    gpioPin: "GPIO 27 (D27) → Relay IN1",
    activeSpecs: "12V DC • 0.35A (4.2W) • 2,400 RPM • 45 CFM",
    idleSpecs: "0.00A (0W • Chờ) • Tiếp điểm NO mở",
    physicsEffect: "Tác động vật lý: Xả -95 ppm CO₂ & làm mát -0.3°C mỗi chu kỳ 3s",
    icon: (
      <svg className="w-4 h-4 text-[#C28E58]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 12c0-3 2.5-5.5 5.5-5.5S23 9 23 12c0 3-2.5 5.5-5.5 5.5S12 15 12 12Z" />
        <path d="M12 12c-3 0-5.5-2.5-5.5-5.5S9 1 12 1c3 0 5.5 2.5 5.5 5.5S15 12 12 12Z" />
        <path d="M12 12c0 3-2.5 5.5-5.5 5.5S1 15 1 12c0-3 2.5-5.5 5.5-5.5S12 9 12 12Z" />
        <path d="M12 12c3 0 5.5 2.5 5.5 5.5S15 23 12 23c-3 0-5.5-2.5-5.5-5.5S9 12 12 12Z" />
      </svg>
    ),
  },
  {
    type: "MISTING_SYSTEM",
    label: "Máy phun sương siêu âm",
    hint: "Bù ẩm hạt nano đảm bảo độ ẩm 85% - 95%",
    gpioPin: "GPIO 26 (D26) → Relay IN2",
    activeSpecs: "5V DC Type-C • 0.42A (2.1W) • Biến tần gốm 108 kHz",
    idleSpecs: "0.00A (0W • Chờ) • Tiếp điểm NO mở",
    physicsEffect: "Tác động vật lý: Bù ẩm +2.2% RH & hạ nhiệt -0.2°C mỗi chu kỳ 3s",
    icon: (
      <svg className="w-4 h-4 text-[#C28E58]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v6" />
        <path d="m4.93 10.93 4.24-4.24" />
        <path d="M2 18h6" />
        <path d="M20 18h2" />
        <path d="m19.07 10.93-4.24-4.24" />
        <path d="M22 22H2" />
        <path d="m16 16-4-4-4 4" />
      </svg>
    ),
  },
] as const;

export interface RoomTelemetrySnapshot {
  dataId?: number;
  temperature: number;
  humidity: number;
  co2: number;
  lightLux?: number;
  recordedAt?: string;
}

interface Props {
  roomId: number;
  roomCode?: string;
  devices: Record<string, DeviceState>;
  telemetry?: RoomTelemetrySnapshot;
  isPhysicsSimActive?: boolean;
  onToggle: (deviceType: string, next: boolean) => void;
}

export default function HardwareControls({
  roomId,
  roomCode = `RM0${roomId}`,
  devices,
  telemetry,
  isPhysicsSimActive,
  onToggle,
}: Props) {
  const temp = telemetry?.temperature ?? 24.5;
  const hum = telemetry?.humidity ?? 88.5;
  const co2 = telemetry?.co2 ?? 620;

  return (
    <section className="rounded-2xl border border-[#E0D3C1] dark:border-[#474039] bg-white dark:bg-[#27231F] p-5 shadow-sm transition-colors">
      <header className="mb-3.5 flex items-center justify-between pb-3 border-b border-[#F0E6D8] dark:border-[#2D1D13]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#FAF5EE] dark:bg-[#322D28] border border-[#DECFC0] dark:border-[#474039] flex items-center justify-center text-[#C28E58]">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <rect x="9" y="9" width="6" height="6" />
              <line x1="9" y1="1" x2="9" y2="4" />
              <line x1="15" y1="1" x2="15" y2="4" />
              <line x1="9" y1="20" x2="9" y2="23" />
              <line x1="15" y1="20" x2="15" y2="23" />
              <line x1="20" y1="9" x2="23" y2="9" />
              <line x1="20" y1="14" x2="23" y2="14" />
              <line x1="1" y1="9" x2="4" y2="9" />
              <line x1="1" y1="14" x2="4" y2="14" />
            </svg>
          </div>
          <div>
            <h2 className="font-bold text-sm text-[#24170E] dark:text-[#FFF5EA]">
              Điều Khiển Thiết Bị Buồng ({roomCode})
            </h2>
            <p className="text-[11px] text-[#735843] dark:text-[#BFA895]">
              Rơ-le Songle 5V Active-LOW &amp; Phản hồi nhiệt động lực học CSDL
            </p>
          </div>
        </div>

        {isPhysicsSimActive && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 animate-pulse">
            ⚡ Đang điều tiết vật lý...
          </span>
        )}
      </header>

      {/* Thanh Giám Sát Vi Khí Hậu Thực Tế Của Buồng Ngay Trên Khung Rơ-le */}
      <div className="mb-3.5 p-2.5 rounded-xl bg-[#FAF5EE] dark:bg-[#1E1B18] border border-[#DECFC0] dark:border-[#474039] grid grid-cols-3 gap-2 text-center font-mono">
        <div className="p-1.5 rounded-lg bg-white dark:bg-[#27231F] border border-[#E8DCCE] dark:border-[#3A332C]">
          <span className="text-[9px] font-sans font-bold text-[#8A5C38] dark:text-[#BFA895] block">
            NHIỆT ĐỘ BUỒNG
          </span>
          <strong className={`text-xs font-black ${temp > 28 ? "text-rose-600" : "text-[#24170E] dark:text-[#FFF5EA]"}`}>
            {Number(temp).toFixed(1)}°C
          </strong>
        </div>
        <div className="p-1.5 rounded-lg bg-white dark:bg-[#27231F] border border-[#E8DCCE] dark:border-[#3A332C]">
          <span className="text-[9px] font-sans font-bold text-[#8A5C38] dark:text-[#BFA895] block">
            ĐỘ ẨM (DHT11)
          </span>
          <strong className={`text-xs font-black ${hum < 80 ? "text-amber-600" : "text-emerald-700 dark:text-emerald-400"}`}>
            {Number(hum).toFixed(1)}% RH
          </strong>
        </div>
        <div className="p-1.5 rounded-lg bg-white dark:bg-[#27231F] border border-[#E8DCCE] dark:border-[#3A332C]">
          <span className="text-[9px] font-sans font-bold text-[#8A5C38] dark:text-[#BFA895] block">
            KHÍ CO₂ (MQ-135)
          </span>
          <strong className={`text-xs font-black ${co2 > 1000 ? "text-rose-600" : "text-[#24170E] dark:text-[#FFF5EA]"}`}>
            {Math.round(co2)} ppm
          </strong>
        </div>
      </div>

      <ul className="space-y-3.5">
        {DEVICES.map((d) => {
          const state = devices[`${roomId}:${d.type}`];
          const on = state?.on ?? false;
          const isAutoTrigger = state?.triggeredBy === "T_SQL_TRIGGER_AUTO";
          return (
            <li
              key={d.type}
              className={`p-3 rounded-xl border transition-all ${
                on
                  ? "bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/80 shadow-2xs"
                  : "bg-[#FAF5EE]/70 dark:bg-[#1E1B18] border-[#E8DCCE] dark:border-[#474039]"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-lg border shrink-0 mt-0.5 ${
                      on
                        ? "bg-emerald-100 dark:bg-emerald-950 border-emerald-300 dark:border-emerald-700"
                        : "bg-white dark:bg-[#322D28] border-[#E0D3C1] dark:border-[#474039]"
                    }`}
                  >
                    <div className={on && d.type === "EXHAUST_FAN" ? "animate-spin" : on ? "animate-pulse" : ""}>
                      {d.icon}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-xs text-[#24170E] dark:text-[#FFF5EA]">{d.label}</p>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                          on
                            ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800"
                            : "bg-[#EAE0D3] dark:bg-[#322D28] text-[#735843] dark:text-[#B9ADA1]"
                        }`}
                      >
                        {on ? "ĐANG BẬT" : "ĐANG TẮT"}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#735843] dark:text-[#BFA895] mt-0.5">{d.hint}</p>
                  </div>
                </div>
                <Switch checked={on} label={d.label} onChange={(next) => onToggle(d.type, next)} />
              </div>

              {/* Thông số kỹ thuật phần cứng chân GPIO, Dòng tải & Nguồn kích hoạt */}
              <div className="mt-2.5 pt-2 border-t border-[#E8DCCE]/80 dark:border-[#38312B] space-y-1 text-[10px] font-mono">
                <div className="flex items-center justify-between text-[#6B513E] dark:text-[#BFA895]">
                  <span>Chân mạch: <strong>{d.gpioPin}</strong></span>
                  <span className={on ? "text-emerald-700 dark:text-emerald-400 font-bold" : "text-[#8C6D53]"}>
                    {on ? "Mức LOW (0.0V • Đóng NO)" : "Mức HIGH (3.3V • Ngắt)"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#6B513E] dark:text-[#BFA895]">
                  <span>Thông số tải:</span>
                  <strong className={on ? "text-[#24170E] dark:text-[#FFF5EA]" : "text-[#8C6D53]"}>
                    {on ? d.activeSpecs : d.idleSpecs}
                  </strong>
                </div>
                {on && (
                  <div className="text-emerald-700 dark:text-emerald-400 font-sans font-semibold pt-0.5">
                    {d.physicsEffect}
                  </div>
                )}
                <div className="flex items-center justify-between pt-0.5 text-[#8C6D53] dark:text-[#9E8775]">
                  <span>Lệnh gần nhất:</span>
                  <span
                    className={`px-1.5 py-0.2 rounded font-bold ${
                      isAutoTrigger
                        ? "bg-amber-100/80 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                        : "text-[#523522] dark:text-[#E2BA78]"
                    }`}
                  >
                    {state?.triggeredBy || "T_SQL_TRIGGER_AUTO"}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
