@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo   Выкладываю изменения на viva-devichnik.ru
echo   ---------------------------------------------
echo.

git add -A
git diff --cached --quiet && (
  echo   Изменений нет — выкладывать нечего.
  echo.
  pause
  exit /b 0
)

echo   Что изменилось:
git diff --cached --name-status
echo.

for /f "tokens=1-3 delims=. " %%a in ("%date%") do set "D=%%a.%%b.%%c"
for /f "tokens=1-2 delims=:" %%a in ("%time%") do set "T=%%a:%%b"
git commit -q -m "Правки сайта %D% %T%"
git push -q origin main

if errorlevel 1 (
  echo.
  echo   Не удалось отправить. Проверьте интернет и попробуйте снова.
  echo.
  pause
  exit /b 1
)

echo.
echo   Готово. Сайт обновится на https://viva-devichnik.ru через 1-2 минуты.
echo.
pause
