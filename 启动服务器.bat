@echo off
chcp 65001 >nul
title Portfolio 本地服务器
echo.
echo  ==========================================
echo   Portfolio 服务器启动中...
echo  ==========================================
echo.
cd /d "%~dp0"
python server.py
if %errorlevel% neq 0 (
  echo.
  echo  [错误] Python 未安装或启动失败
  echo  请先安装 Python: https://www.python.org/downloads/
  echo.
  pause
)
