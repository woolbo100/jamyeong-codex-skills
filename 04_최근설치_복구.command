#!/bin/bash
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if python3 -c 'import sys;sys.exit(sys.version_info < (3,10))' 2>/dev/null; then
  python3 -E -X utf8 -u -B installer/setup.py restore
  rc=$?
else
  echo "Python 3.10 이상을 python.org에서 설치하고 다시 열어 주세요."
  rc=1
fi
read -r -p "안내를 확인한 뒤 Enter를 누르세요."
exit "$rc"
