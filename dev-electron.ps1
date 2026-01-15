$p1 = Start-Process npm -ArgumentList "run dev" -PassThru
Write-Host "Started Next.js dev server (PID: $($p1.Id))"
Write-Host "Waiting for localhost:3000..."

npx wait-on http://localhost:3000

Write-Host "Starting Electron..."
$p2 = Start-Process npx -ArgumentList "electron ." -PassThru
Write-Host "Started Electron (PID: $($p2.Id))"

Wait-Process -Id $p2.Id
Stop-Process -Id $p1.Id -Force
Write-Host "Stopped Next.js dev server"
