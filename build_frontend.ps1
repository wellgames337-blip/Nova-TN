$env:PATH = 'C:\Program Files\nodejs;C:\Users\Administrator\AppData\Roaming\npm;' + $env:PATH
Set-Location -Path "C:\Users\Administrator\Documents\Nova TN\frontend"
Write-Host "Running npm install in frontend..."
& 'C:\Program Files\nodejs\npm.cmd' install
Write-Host "Running next build..."
& 'C:\Program Files\nodejs\npm.cmd' run build
Write-Host "Done."
