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
            const opcionesPorDefecto = ['Tutela', 'Incidente', 'Habeas Corpus', 'Civil', 'Laboral', 'Administrativo'];
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    success: true,
                    tipos: opcionesPorDefecto,
                    mensaje: 'Usando opciones por defecto - Airtable no configurado'
                })
            };
        }

        const base = new Airtable({ apiKey: process.env.AIRTABLE_TOKEN }).base(process.env.AIRTABLE_BASE_ID);
        
        let tipos = [];
        
        // Intentar diferentes nombres de tabla
        const tablasPosibles = ['tipo', 'Tipos', 'tipos', 'Tipo de Proceso'];
        
        for (let tabla of tablasPosibles) {
            try {
                const records = await base(tabla).select({ maxRecords: 50 }).firstPage();
                
                // Buscar campo que contenga los tipos
                const camposPosibles = ['Tipo', 'tipo', 'Nombre', 'nombre', 'Name', 'name'];
                
                for (let campo of camposPosibles) {
                    if (records.length > 0 && records[0].fields[campo]) {
                        tipos = records.map(record => record.fields[campo]).filter(tipo => tipo != null);
                        console.log(`✅ Tipos cargados desde tabla "${tabla}", campo "${campo}": ${tipos.length}`);
                        break;
                    }
                }
                
                if (tipos.length > 0) break;
            } catch (error) {
                // Continuar con la siguiente tabla
                continue;
            }
        }

        if (tipos.length === 0) {
            const opcionesPorDefecto = ['Tutela', 'Incidente', 'Habeas Corpus', 'Civil', 'Laboral', 'Administrativo'];
            tipos = opcionesPorDefecto;
        }

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                tipos: tipos,
                totalRegistros: tipos.length
            })
        };

    } catch (error) {
        console.error('Error en tipos-proceso:', error);
        const opcionesPorDefecto = ['Tutela', 'Incidente', 'Habeas Corpus', 'Civil', 'Laboral', 'Administrativo'];
        
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                tipos: opcionesPorDefecto,
                mensaje: 'Usando opciones por defecto por error: ' + error.message
            })
        };
    }
};