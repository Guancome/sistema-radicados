const Airtable = require('airtable');

// Configuración de días por tipo de proceso
const DIAS_VENCIMIENTO = {
    'TUTELA': 8,
    'INCIDENTE': 8,
    'HABEAS CORPUS': 1,
    'DEFAULT': 9
};

// Función para calcular días hábiles
function calcularDiasHabiles(fechaInicio, diasHabiles, diasNoLaborables = []) {
    let fecha = new Date(fechaInicio);
    let diasContados = 0;
    
    while (diasContados < diasHabiles) {
        fecha.setDate(fecha.getDate() + 1);
        
        if (esDiaHabil(fecha, diasNoLaborables)) {
            diasContados++;
        }
    }
    
    return fecha;
}

function esDiaHabil(fecha, diasNoLaborables = []) {
    const diaSemana = fecha.getDay();
    
    // Domingo (0) o Sábado (6)
    if (diaSemana === 0 || diaSemana === 6) {
        return false;
    }
    
    const fechaStr = fecha.toISOString().split('T')[0];
    if (diasNoLaborables.includes(fechaStr)) {
        return false;
    }
    
    return true;
}

exports.handler = async function(event, context) {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    try {
        const { fechaAdmision, tipoProceso } = JSON.parse(event.body);
        
        if (!fechaAdmision || !tipoProceso) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({
                    success: false,
                    message: 'Fecha de admisión y tipo de proceso son requeridos'
                })
            };
        }

        // Cargar días no laborables
        let diasNoLaborables = [];
        if (process.env.AIRTABLE_TOKEN && process.env.AIRTABLE_BASE_ID) {
            try {
                const base = new Airtable({ apiKey: process.env.AIRTABLE_TOKEN }).base(process.env.AIRTABLE_BASE_ID);
                
                // Intentar cargar días no laborables
                const tablasPosibles = ['NoLab', 'nolab', 'Días No Laborables'];
                for (let tabla of tablasPosibles) {
                    try {
                        const records = await base(tabla).select({ maxRecords: 100 }).firstPage();
                        if (records.length > 0) {
                            diasNoLaborables = records.map(record => {
                                const fecha = record.fields.FECHA || record.fields.fecha || record.fields.Fecha;
                                return typeof fecha === 'string' ? fecha : new Date(fecha).toISOString().split('T')[0];
                            }).filter(fecha => fecha != null);
                            break;
                        }
                    } catch (error) {
                        continue;
                    }
                }
            } catch (error) {
                console.log('⚠️ No se pudieron cargar días no laborables');
            }
        }

        // Determinar días según tipo de proceso
        const tipoUpper = tipoProceso.toUpperCase().trim();
        let diasVencimiento = DIAS_VENCIMIENTO.DEFAULT;

        if (DIAS_VENCIMIENTO[tipoUpper]) {
            diasVencimiento = DIAS_VENCIMIENTO[tipoUpper];
        } else if (tipoUpper.includes('TUTELA')) {
            diasVencimiento = 8;
        } else if (tipoUpper.includes('HABEAS CORPUS')) {
            diasVencimiento = 1;
        } else if (tipoUpper.includes('INCIDENTE')) {
            diasVencimiento = 8;
        }

        // Calcular fecha de vencimiento
        const fechaAdmisionDate = new Date(fechaAdmision);
        const fechaVencimiento = calcularDiasHabiles(fechaAdmisionDate, diasVencimiento, diasNoLaborables);

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                fechaVencimiento: fechaVencimiento.toISOString().split('T')[0],
                diasHabiles: diasVencimiento,
                tipoProceso: tipoProceso,
                diasNoLaborablesUsados: diasNoLaborables.length
            })
        };

    } catch (error) {
        console.error('Error en calcular-vencimiento:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                message: error.message
            })
        };
    }
};