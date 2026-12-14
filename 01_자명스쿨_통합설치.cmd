@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
pushd "%~dp0" || exit /b 1
set "PYTHONUTF8=1"
set "PYTHONUNBUFFERED=1"
echo 자명스쿨 v1.9.0  -  잠시만 기다려 주세요.
if not exist "installer\setup.py" goto unpack
if defined VIRTUAL_ENV if exist "%VIRTUAL_ENV%\Scripts\python.exe" goto venv
where python.exe >nul 2>&1 && python -c "import sys;sys.exit(sys.version_info < (3,10))" >nul 2>&1 && goto python
where py.exe >nul 2>&1 && py -3 -c "import sys;sys.exit(sys.version_info < (3,10))" >nul 2>&1 && goto py
echo Python 3.10 이상이 필요합니다. https://www.python.org/downloads/ 에서 설치 후 다시 열어 주세요.
goto error
:unpack
echo 먼저 ZIP의 모든 파일을 압축 풀기 한 뒤 같은 폴더에서 다시 실행하세요.
:error
set "rc=1"
goto finish
:venv
"%VIRTUAL_ENV%\Scripts\python.exe" -I -X utf8 -u -B installer\setup.py install
goto result
:py
py -3 -E -X utf8 -u -B installer\setup.py install
goto result
:python
python -E -X utf8 -u -B installer\setup.py install
:result
set "rc=%errorlevel%"
:finish
popd
if "%rc%"=="0" echo 정상 종료했습니다.
if not "%rc%"=="0" echo 위 안내를 확인하고 필요하면 이 창을 캡처해 Codex에 보여 주세요.
pause
exit /b %rc%
