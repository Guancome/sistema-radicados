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
        // Verificar configuración de Airtable
        const airtableConfigurado = !!(process.env.AIRTABLE_TOKEN && process.env.AIRTABLE_BASE_ID);
        
        let infoAirtable = { configurado: false };
        
        if (airtableConfigurado) {
            try {
                const base = new Airtable({ apiKey: process.env.AIRTABLE_TOKEN }).base(process.env.AIRTABLE_BASE_ID);
                // Intentar una consulta simple para verificar conexión
                const tables = await base('Procesos').select({ maxRecords: 1 }).firstPage();
                infoAirtable = {
                    configurado: true,
                    conectado: true,
                    tablaProcesos: true
                };
            } catch (error) {
                infoAirtable = {
                    configurado: true,
                    conectado: false,
                    error: error.message
                };
            }
        }

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                status: '✅ Servidor Netlify funcionando',
                timestamp: new Date().toISOString(),
                modo: 'Netlify Functions',
                airtable: infoAirtable,
                configDiasVencimiento: {
                    'TUTELA': 8,
                    'INCIDENTE': 8,
                    'HABEAS CORPUS': 1,
                    'DEFAULT': 9
                }
            })
        };

    } catch (error) {
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                status: '❌ Error en servidor Netlify',
                error: error.message
            })
        };
    }
};