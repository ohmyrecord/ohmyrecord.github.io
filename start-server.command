#!/bin/bash
# Mac: 이 파일을 더블클릭하면 로컬 서버로 사이트가 열립니다 (Python 3 필요)
cd "$(dirname "$0")"
open "http://localhost:8030/"
python3 -m http.server 8030
