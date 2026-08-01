@echo off
set "PATH=C:\Program Files\nodejs;C:\Users\Administrator\AppData\Roaming\npm;%PATH%"
"C:\Users\Administrator\AppData\Roaming\npm\supabase.cmd" db push --linked
if %errorlevel% equ 0 (
   "C:\Users\Administrator\AppData\Roaming\npm\supabase.cmd" functions deploy lostfound
)
