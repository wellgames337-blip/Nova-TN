$files1 = Get-ChildItem -Path 'C:\Users\Administrator\Documents\Nova TN\frontend\pages' -Filter *.tsx
foreach ($f in $files1) {
    (Get-Content $f.FullName) -replace 'from ''\.\./(context|components|lib)', 'from ''../src/$1' -replace 'from ""\.\./(context|components|lib)', 'from ""../src/$1' | Set-Content $f.FullName
}
$files2 = Get-ChildItem -Path 'C:\Users\Administrator\Documents\Nova TN\frontend\src\pages' -Filter *.tsx
foreach ($f in $files2) {
    (Get-Content $f.FullName) -replace 'from ''\.\./src/(context|components|lib)', 'from ''../$1' -replace 'from ""\.\./src/(context|components|lib)', 'from ""../$1' | Set-Content $f.FullName
}
