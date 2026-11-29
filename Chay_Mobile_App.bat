@echo off
title MushroomCloud - Ung Dung Di Dong Khach Hang (Mobile App)
cls

echo ========================================================================
echo    MUSHROOMCLOUD MOBILE APP - DONG BO NONG TRAI FaaS 100%%
echo    Nen tang: React Native Expo (TypeScript) + Socket.io Realtime
echo    Kien truc su CSDL / Chu du an: Le Minh Tai (BryannLee202)
echo ========================================================================
echo.
echo [*] Kiem tra ket noi den Backend API (Port 5000)...
curl.exe -s -o nul http://127.0.0.1:5000/api/health
if %errorlevel% neq 0 (
    echo [CANH BAO] Backend Port 5000 chua chay!
    echo He thong se tu dong khoi dong Backend o cua so an...
    start "MC_Backend" /min cmd /c "cd /d "%~dp0backend" && npm run dev"
    echo Dang cho Backend san sang...
    :WAIT_BE
    ping 127.0.0.1 -n 2 > nul
    curl.exe -s -o nul http://127.0.0.1:5000/api/health
    if %errorlevel% neq 0 goto WAIT_BE
    echo [OK] Backend da ket noi thanh cong!
) else (
    echo [OK] Backend Port 5000 dang hoat dong tot!
)

echo.
echo [*] Khoi chay Expo Development Server cho Mobile App...
echo - Buoc 1: Mo dien thoai (iOS/Android), cai ung dung "Expo Go" tu App Store / Google Play.
echo - Buoc 2: Ket noi dien thoai vao cung mang WiFi voi may tinh.
echo - Buoc 3: Mo camera hoac app Expo Go quet ma QR hien thi ben duoi de mo app truc tiep!
echo.
cd /d "%~dp0mobile"
npx expo start -c
