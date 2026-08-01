$env:PATH = 'C:\Program Files\nodejs;C:\Users\Administrator\AppData\Roaming\npm;' + $env:PATH
Write-Host "=== Deploying services ==="
& 'C:\Users\Administrator\AppData\Roaming\npm\supabase.cmd' functions deploy services
Write-Host "=== Deploying posts ==="
& 'C:\Users\Administrator\AppData\Roaming\npm\supabase.cmd' functions deploy posts
Write-Host "=== Deploying lostfound ==="
& 'C:\Users\Administrator\AppData\Roaming\npm\supabase.cmd' functions deploy lostfound
Write-Host "=== All deployments done ==="
