@echo off
chcp 65001 >nul
title the fool - descargar audios
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0descargar.ps1" %*
