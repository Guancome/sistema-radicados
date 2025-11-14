# Configuración inicial
$directorioBase = "D:\OneDrive - Consejo Superior de la Judicatura\Archivos Despacho\TutelasJ03\2020\1"

# Contadores
$totalProcesados = 0
$totalErrores = 0
$totalNoEncontrados = 0

Write-Host "BUSCANDO Y ACTUALIZANDO ARCHIVOS EXCEL..." -ForegroundColor Cyan
Write-Host "=" * 60

$carpetas = Get-ChildItem -Path $directorioBase -Directory

foreach ($carpeta in $carpetas) {
    # Buscar cualquier archivo Excel en la carpeta
    $archivosExcel = Get-ChildItem -Path $carpeta.FullName -File | Where-Object {
        $_.Extension -match '\.xls[mx]?$' -or $_.Name -like "*Indice*"
    }
    
    if ($archivosExcel) {
        # Tomar el primer archivo Excel encontrado
        $archivo = $archivosExcel[0]
        
        try {
            Write-Host "Procesando: $($carpeta.Name)" -ForegroundColor White
            Write-Host "  Archivo: $($archivo.Name)" -ForegroundColor Gray
            
            # Abrir Excel
            $excel = New-Object -ComObject Excel.Application
            $excel.Visible = $false
            $excel.DisplayAlerts = $false
            
            # Abrir el archivo
            $rutaCompleta = $archivo.FullName
            $libro = $excel.Workbooks.Open($rutaCompleta)
            $hoja = $libro.Worksheets.Item(1)
            
            # Escribir el nombre de la carpeta en B5
            $hoja.Cells.Item(5, 2).Value = $carpeta.Name
            
            # Guardar y cerrar
            $libro.Save()
            $libro.Close()
            $excel.Quit()
            
            # Liberar recursos
            [System.Runtime.Interopservices.Marshal]::ReleaseComObject($hoja) | Out-Null
            [System.Runtime.Interopservices.Marshal]::ReleaseComObject($libro) | Out-Null
            [System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
            
            $totalProcesados++
            Write-Host "  ✓ Completado: $($carpeta.Name)" -ForegroundColor Green
        }
        catch {
            $totalErrores++
            Write-Host "  ✗ Error en $($carpeta.Name): $($_.Exception.Message)" -ForegroundColor Red
        }
        finally {
            # Limpieza
            if ($excel) { $excel.Quit() }
            Get-Process excel -ErrorAction SilentlyContinue | Stop-Process -Force
        }
    } else {
        $totalNoEncontrados++
        Write-Host "! No se encontró NINGÚN archivo Excel en $($carpeta.Name)" -ForegroundColor Red
    }
}

# Resumen
Write-Host "=" * 60
Write-Host "RESUMEN:" -ForegroundColor Cyan
Write-Host "Procesados: $totalProcesados" -ForegroundColor Green
Write-Host "Errores: $totalErrores" -ForegroundColor Red
Write-Host "Sin archivos Excel: $totalNoEncontrados" -ForegroundColor Yellow