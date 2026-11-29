@echo off
title MushroomCloud - Trinh Chay Kiem Thu Tu Dong Toan Dien
cls

echo ========================================================================
echo    BO KIEM THU TU DONG TOAN DIEN MUSHROOMCLOUD (1-CLICK TEST RUNNER)
echo    Do An: He Quan Tri Co So Du Lieu Nang Cao - DH SPKT TP.HCM (HCMUTE)
echo    Tac gia va Kien truc su CSDL: Le Minh Tai (BryannLee202)
echo ========================================================================
echo.

echo [1/6] Kiem tra moi truong Node.js...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [LOI] Node.js chua duoc cai dat tren he thong!
    pause
    exit /b 1
)
echo       [OK] Node.js OK.

echo.
echo [2/6] Thuc thi 18/18 kich ban kiem thu dong thoi T-SQL CSDL MS SQL Server...
node "%~dp0scripts/test-runner.js"
if %errorlevel% neq 0 (
    echo.
    echo [THAT BAI] Bo kiem thu CSDL phat hien loi!
    pause
    exit /b 1
)

echo.
echo [3/6] Quet bao mat tinh (Static Security Audit) tren ca 4 tang (Web, Backend, Mobile Expo, Flutter)...
node "%~dp0scripts/security_audit.js"
if %errorlevel% neq 0 (
    echo [THAT BAI] Quet bao mat phat hien van de!
    pause
    exit /b 1
)

echo.
echo [4/6] Kiem tra tinh toan ven va bien dich TypeScript Backend...
cd /d "%~dp0backend"
call npm run build
if %errorlevel% neq 0 (
    echo [THAT BAI] Bien dich TypeScript Backend khong thanh cong!
    pause
    exit /b 1
)
echo       [OK] Backend TypeScript build: PASS (0 errors).

echo.
echo [5/6] Kiem tra tinh toan ven va bien dich TypeScript Mobile App (React Native Expo)...
cd /d "%~dp0mobile"
call npx tsc --noEmit
if %errorlevel% neq 0 (
    echo [THAT BAI] Bien dich TypeScript Mobile App khong thanh cong!
    pause
    exit /b 1
)
echo       [OK] Mobile App TypeScript build: PASS (0 errors).

echo.
echo [6/6] Thuc thi Master QA Automation Suite (7/7 Phan he: BDD, Concurrency, Fuzzing, Swagger, IoT, ROI, Mobile E2E)...
curl.exe -s -o nul http://127.0.0.1:5000/api/health
if %errorlevel% neq 0 (
    echo       [*] Tu dong khoi dong Backend Port 5000 phuc vu kiem thu E2E...
    start "MC_Test_Backend" /min cmd /c "cd /d "%~dp0backend" && node dist/server.js"
    :WAIT_TEST_BE
    ping 127.0.0.1 -n 2 > nul
    curl.exe -s -o nul http://127.0.0.1:5000/api/health
    if %errorlevel% neq 0 goto WAIT_TEST_BE
)
cd /d "%~dp0"
node "%~dp0scripts/run_awesome_test_suite.js"
if %errorlevel% neq 0 (
    echo [THAT BAI] Master QA Automation Suite phat hien loi!
    pause
    exit /b 1
)

echo.
echo ========================================================================
echo    TAT CA 6/6 GIAI DOAN KIEM THU DEU DAT CHUAN 100%% (ALL GREEN)!
echo    He thong Web + Mobile + Backend + MS SQL Server dong bo tuyet doi.
echo ========================================================================
echo.
pause
exit /b 0
