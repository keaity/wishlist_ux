@echo off
start /b "" "C:\Users\User\AppData\Local\Programs\DeepSeek Harness\resources\runtime\primary-runtime\dependencies\node\bin\node.exe" "D:\User\Desktop\wishlist ux\node_modules\vite\bin\vite.js" preview --port 4173
timeout /t 3 >nul
echo Server should be running on http://localhost:4173
