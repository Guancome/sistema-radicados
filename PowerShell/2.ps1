# Script de diagnóstico - Guarda como diagnosticar.ps1
$directorioBase = "D:\OneDrive - Consejo Superior de la Judicatura\Archivos Despacho\TutelasJ03\2020\1"

Write-Host "BUSCANDO ARCHIVOS EXCEL EN LAS CARPETAS..." -ForegroundColor Cyan
Write-Host "=" * 60

$carpetas = Get-ChildItem -Path $directorioBase -Directory

foreach ($carpeta in $carpetas) {
    $archivosExcel = Get-ChildItem -Path $carpeta.FullName -File | Where-Object {
        $_.Extension -match '\.xls[mx]?$'
    }
    
    if ($archivosExcel) {
        Write-Host "Carpeta: $($carpeta.Name)" -ForegroundColor Green
        foreach ($archivo in $archivosExcel) {
            Write-Host "  └── $($archivo.Name)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "Carpeta: $($carpeta.Name) - SIN archivos Excel" -ForegroundColor Red
    }
}