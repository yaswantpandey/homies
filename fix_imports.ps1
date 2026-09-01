$files = Get-ChildItem -Recurse -Path "apps\web" -Include "*.ts","*.tsx"
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $oldPattern = '@/../../packages/types'
    $newPattern = '@/lib/types'
    $updated = $content.Replace($oldPattern, $newPattern)
    if ($content -ne $updated) {
        Set-Content -Path $file.FullName -Value $updated -NoNewline
        Write-Host "Updated: $($file.Name)"
    }
}
Write-Host "Done."
