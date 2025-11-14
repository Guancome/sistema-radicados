# Configuración inicial
$directorioBase = "D:\OneDrive - Consejo Superior de la Judicatura\Archivos Despacho\TutelasJ03\2020\1"
$nombreArchivo = "000IndiceElectronicoC0.xlsm"

# Contadores
$totalProcesados = 0
$totalErrores = 0

Write-Host "ACTUALIZANDO ARCHIVOS EXCEL..." -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

$carpetas = Get-ChildItem -Path $directorioBase -Directory

foreach ($carpeta in $carpetas) {
    $rutaExcel = Join-Path -Path $carpeta.FullName -ChildPath $nombreArchivo
    $excel = $null
    $libro = $null
    $hoja = $null
    
    if (Test-Path $rutaExcel) {
        try {
            Write-Host "Procesando: $($carpeta.Name)" -ForegroundColor White
            
            # Abrir Excel
            $excel = New-Object -ComObject Excel.Application
            $excel.Visible = $false
            $excel.DisplayAlerts = $false
            $excel.AutomationSecurity = 1  # Deshabilitar macros por seguridad
            
            # Abrir el archivo
            $libro = $excel.Workbooks.Open($rutaExcel)
            $hoja = $libro.Worksheets.Item(1)
            
            # Escribir el nombre de la carpeta en B5
            $hoja.Cells.Item(5, 2).Value = $carpeta.Name
            
            # Guardar y cerrar
            $libro.Save()
            $libro.Close()
            $excel.Quit()
            
            $totalProcesados++
            Write-Host "  COMPLETADO: $($carpeta.Name)" -ForegroundColor Green
        }
        catch {
            $totalErrores++
            Write-Host "  ERROR en $($carpeta.Name): $($_.Exception.Message)" -ForegroundColor Red
        }
        finally {
            # Limpieza segura - sin acceder a objetos COM que puedan estar liberados
            try {
                if ($libro) { 
                    try { $libro.Close() } catch { }
                }
                if ($excel) { 
                    try { $excel.Quit() } catch { }
                }
            } catch {
                # Ignorar errores en la limpieza
            }
            
            # Limpiar procesos Excel residuales de forma segura
            try {
                Get-Process excel -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
            } catch {
                # Ignorar errores al detener procesos
            }
            
            # Limpiar variables
            if ($hoja) { [System.Runtime.Interopservices.Marshal]::ReleaseComObject($hoja) | Out-Null }
            if ($libro) { [System.Runtime.Interopservices.Marshal]::ReleaseComObject($libro) | Out-Null }
            if ($excel) { [System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null }
            
            [System.GC]::Collect()
            [System.GC]::WaitForPendingFinalizers()
        }
    } else {
        Write-Host "  NO ENCONTRADO en $($carpeta.Name)" -ForegroundColor Yellow
    }
}

# Resumen final
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "RESUMEN FINAL:" -ForegroundColor Cyan
Write-Host "Archivos procesados correctamente: $totalProcesados" -ForegroundColor Green
Write-Host "Errores: $totalErrores" -ForegroundColor Red
Write-Host "Proceso completado!" -ForegroundColor Cyan

# Esperar entrada del usuario antes de cerrar
Write-Host "Presiona cualquier tecla para continuar..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")