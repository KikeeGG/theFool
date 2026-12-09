@echo off
chcp 65001 >nul
title the fool - descargar los 200 primeros
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0descargar.ps1" -Limite 200
