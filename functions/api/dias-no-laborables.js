const Airtable = require('airtable');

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
        if (!process.env.AIRTABLE_TOKEN || !process.env.AIRTABLE_BASE_ID) {
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    success: true,
                    diasNoLaborables: []
                })
            };
        }

        const base = new Airtable({ apiKey: process.env.AIRTABLE_TOKEN }).base(process.env.AIRTABLE_BASE_ID);
        
        let diasNoLaborables = [];
        
        // Intentar diferentes nombres de tabla
        const tablasPosibles = ['NoLab', 'nolab', 'Días No Laborables', 'festivos'];
        
        for (let tabla of tablasPosibles) {
            try {
                const records = await base(tabla).select({ maxRecords: 100 }).firstPage();
                
                // Buscar campo que contenga las fechas
                const camposPosibles = ['FECHA', 'fecha', 'Fecha', 'DIA', 'dia'];
                
                for (let campo of camposPosibles) {
                    if (records.length > 0 && records[0].fields[campo]) {
                        diasNoLaborables = records.map(record => {
                            const fecha = record.fields[campo];
                            // Formatear fecha a YYYY-MM-DD
                            return typeof fecha === 'string' ? fecha : new Date(fecha).toISOString().split('T')[0];
                        }).filter(fecha => fecha != null);
                        
                        console.log(`✅ Días no laborables cargados desde tabla "${tabla}", campo "${campo}": ${diasNoLaborables.length}`);
                        break;
                    }
                }
                
                if (diasNoLaborables.length > 0) break;
            } catch (error) {
                // Continuar con la siguiente tabla
                continue;
            }
        }

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                diasNoLaborables: diasNoLaborables
            })
        };

    } catch (error) {
        console.error('Error en dias-no-laborables:', error);
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                diasNoLaborables: []
            })
        };
    }
};