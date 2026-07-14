@echo off
setlocal
set "PLUGIN_DIR=%~dp0"
set "CONTROL_URL=file:///%PLUGIN_DIR:\=/%index.html"
set "OUTPUT_URL=file:///%PLUGIN_DIR:\=/%index.html?view=output"

echo JackCast pcz OBS lower third plugin
echo.
echo Operator control panel:
echo %CONTROL_URL%
echo.
echo OBS Browser Source URL:
echo %OUTPUT_URL%
echo.
echo OBS settings:
echo Width: 1920
echo Height: 1080
echo Custom CSS: leave blank
echo Shutdown source when not visible: off
echo Refresh browser when scene becomes active: off
echo.
start "" "%CONTROL_URL%"
pause
