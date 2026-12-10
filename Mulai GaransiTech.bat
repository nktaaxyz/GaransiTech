@echo off
setlocal
set "PROJECT_DIR=%~dp0"

if exist "C:\xampp\php\php.exe" set "PATH=C:\xampp\php;%PATH%"

where php.exe >nul 2>&1 || (
    echo PHP belum ditemukan. Pasang XAMPP atau tambahkan PHP ke PATH.
    goto :failed
)
where npm.cmd >nul 2>&1 || (
    echo npm belum ditemukan. Pasang Node.js terlebih dahulu.
    goto :failed
)
if not exist "%PROJECT_DIR%backend\.env" (
    echo File backend\.env belum ada. Siapkan konfigurasi dan database Laravel dulu.
    goto :failed
)
if not exist "%PROJECT_DIR%backend\vendor\autoload.php" (
    echo Dependensi backend belum ada. Jalankan composer install di folder backend.
    goto :failed
)
if not exist "%PROJECT_DIR%frontend\node_modules\.bin\next.cmd" (
    echo Dependensi frontend belum ada. Jalankan npm ci di folder frontend.
    goto :failed
)

set "NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api"
start "GaransiTech - Backend" /D "%PROJECT_DIR%backend" cmd /d /k php artisan serve --host=127.0.0.1 --port=8000 --tries=1
start "GaransiTech - Frontend" /D "%PROJECT_DIR%frontend" cmd /d /k npm run dev -- --hostname 127.0.0.1 --port 3000

echo Menunggu GaransiTech siap...
powershell -NoProfile -Command "$deadline = (Get-Date).AddSeconds(60); do { try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 'http://127.0.0.1:8000/up' | Out-Null; Invoke-WebRequest -UseBasicParsing -TimeoutSec 5 'http://127.0.0.1:3000/login' | Out-Null; exit 0 } catch { Start-Sleep -Seconds 1 } } while ((Get-Date) -lt $deadline); exit 1"
if errorlevel 1 (
    echo GaransiTech belum merespons. Cek pesan di jendela Backend dan Frontend.
    goto :failed
)
start "" "http://127.0.0.1:3000"
exit /b 0

:failed
pause
exit /b 1
