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
                statusCode: 500,
                headers,
                body: JSON.stringify({
                    success: false,
                    message: 'Configuración de Airtable incompleta en Netlify'
                })
            };
        }

        if (event.httpMethod === 'POST') {
            const { radicado, tipo, derechoInvocado, accionante, accionado, fechaAdmision, fechaVencimiento } = JSON.parse(event.body);

            console.log('📝 Guardando proceso en Netlify:', { radicado, tipo, derechoInvocado });

            if (!radicado || !tipo || !derechoInvocado || !accionante || !accionado || !fechaAdmision) {
                return {
                    statusCode: 400,
                    headers,
                    body: JSON.stringify({
                        success: false,
                        message: 'Faltan campos requeridos'
                    })
                };
            }

            const base = new Airtable({ apiKey: process.env.AIRTABLE_TOKEN }).base(process.env.AIRTABLE_BASE_ID);
            
            // Intentar diferentes nombres de tabla
            const tablasPosibles = ['Procesos', 'procesos', 'Proceso', 'proceso'];
            let tablaEncontrada = null;
            
            for (let tabla of tablasPosibles) {
                try {
                    // Verificar si la tabla existe intentando una consulta
                    await base(tabla).select({ maxRecords: 1 }).firstPage();
                    tablaEncontrada = tabla;
                    console.log(`✅ Tabla encontrada: ${tabla}`);
                    break;
                } catch (error) {
                    continue;
                }
            }
            
            if (!tablaEncontrada) {
                return {
                    statusCode: 500,
                    headers,
                    body: JSON.stringify({
                        success: false,
                        message: 'No se encontró la tabla de procesos en Airtable'
                    })
                };
            }

            const record = await base(tablaEncontrada).create([
                {
                    fields: {
                        'RADICADO': radicado,
                        'TIPO': tipo,
                        'DERECHO INVOCADO': derechoInvocado,
                        'ACCIONANTE': accionante,
                        'ACCIONADO': accionado,
                        'FECHA DE ADMISIÓN': fechaAdmision,
                        'FECHA VENCIMIENTO': fechaVencimiento || ''
                    }
                }
            ]);

            console.log('✅ Proceso guardado exitosamente en Netlify');

            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    success: true,
                    message: 'Proceso guardado exitosamente en Netlify',
                    recordId: record[0].getId()
                })
            };
        }

        // Si es GET, devolver error
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({
                success: false,
                message: 'Método no permitido'
            })
        };

    } catch (error) {
        console.error('💥 Error en procesos Netlify:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                message: `Error de Netlify: ${error.message}`
            })
        };
    }
};