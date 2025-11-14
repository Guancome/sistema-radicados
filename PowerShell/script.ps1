# Crear el archivo script.ps1
@'
Get-ChildItem -Directory | Where-Object { $_.Name -match "^\d{23}$" } | ForEach-Object {
    $sourceDir = $_.FullName
    $destDir = Join-Path $sourceDir "primerainstancia\principal"
    
    if (Test-Path $destDir) {
        # Contar archivos antes de mover
        $files = Get-ChildItem $sourceDir -File
        $fileCount = $files.Count
        
        if ($fileCount -gt 0) {
            # Mover cada archivo
            $files | ForEach-Object {
                Move-Item $_.FullName $destDir -ErrorAction SilentlyContinue
            }
            Write-Host "✅ Movidos $fileCount archivos de: $($_.Name)" -ForegroundColor Green
        } else {
            Write-Host "⚠️  No hay archivos en: $($_.Name)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "❌ No existe la ruta destino en: $($_.Name)" -ForegroundColor Red
    }
}
'@ | Out-File -FilePath "script.ps1" -Encoding UTF8