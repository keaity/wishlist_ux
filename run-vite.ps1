$node = "C:\Users\User\AppData\Local\Programs\DeepSeek Harness\resources\runtime\primary-runtime\dependencies\node\bin\node.exe"
$vite = "D:\User\Desktop\wishlist ux\node_modules\vite\bin\vite.js"
Start-Process $node -ArgumentList "`"$vite`"" -WorkingDirectory "D:\User\Desktop\wishlist ux" -WindowStyle Hidden
Start-Sleep -Seconds 2
Write-Host "Checking port 5173..."
$check = netstat -ano | Select-String ":5173 "
if ($check) {
    Write-Host "Port 5173 is listening!"
    Write-Host $check
} else {
    Write-Host "Port 5173 not found yet"
}
