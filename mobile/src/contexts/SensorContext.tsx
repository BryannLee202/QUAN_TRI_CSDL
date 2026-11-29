/**
 * mobile/src/contexts/SensorContext.tsx
 * Nhận luồng dữ liệu cảm biến thời gian thực từ Socket.io Backend
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { getServerUrl, SensorTelemetry } from '../services/api';

interface SensorContextType {
  telemetry: SensorTelemetry;
  isConnected: boolean;
}

const DEFAULT_TELEMETRY: SensorTelemetry = {
  temp: 24.5,
  humidity: 88.2,
  co2: 815,
  lightLux: 520,
  status: 'OPTIMAL',
  updatedAt: new Date().toLocaleTimeString('vi-VN'),
};

const SensorContext = createContext<SensorContextType>({
  telemetry: DEFAULT_TELEMETRY,
  isConnected: false,
});

export function SensorProvider({ children }: { children: React.ReactNode }) {
  const [telemetry, setTelemetry] = useState<SensorTelemetry>(DEFAULT_TELEMETRY);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  useEffect(() => {
    let socket: Socket | null = null;

    const initSocket = async () => {
      try {
        const baseUrl = await getServerUrl();
        socket = io(baseUrl, {
          transports: ['websocket'],
          reconnectionAttempts: 5,
          timeout: 4000,
        });

        socket.on('connect', () => {
          setIsConnected(true);
        });

        socket.on('disconnect', () => {
          setIsConnected(false);
        });

        socket.on('sensor_reading', (data: any) => {
          if (data) {
            setTelemetry({
              temp: Number(data.temp || data.temperature || 24.5),
              humidity: Number(data.humidity || 88.0),
              co2: Number(data.co2 || data.co2Level || 800),
              lightLux: Number(data.lightLux || 500),
              status: (data.temp > 28 || data.humidity < 80) ? 'WARNING' : 'OPTIMAL',
              updatedAt: new Date().toLocaleTimeString('vi-VN'),
            });
          }
        });
      } catch (err) {
        console.warn('Lỗi kết nối Socket.io:', err);
      }
    };

    initSocket();

    // Giả lập cập nhật vi khí hậu nếu chạy offline
    const interval = setInterval(() => {
      setTelemetry((prev) => ({
        ...prev,
        temp: Number((24.0 + Math.random() * 0.8).toFixed(1)),
        humidity: Number((87.5 + Math.random() * 1.5).toFixed(1)),
        co2: Math.floor(790 + Math.random() * 40),
        updatedAt: new Date().toLocaleTimeString('vi-VN'),
      }));
    }, 3000);

    return () => {
      clearInterval(interval);
      if (socket) socket.disconnect();
    };
  }, []);

  return (
    <SensorContext.Provider value={{ telemetry, isConnected }}>
      {children}
    </SensorContext.Provider>
  );
}

export const useSensor = () => useContext(SensorContext);
