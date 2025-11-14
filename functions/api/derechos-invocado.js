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
            const opcionesPorDefecto = ['Derecho Fundamental', 'Derecho Civil', 'Derecho Laboral', 'Derecho Administrativo', 'Derecho Constitucional', 'Derecho Penal'];
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    success: true,
                    derechos: opcionesPorDefecto,
                    mensaje: 'Usando opciones por defecto - Airtable no configurado'
                })
            };
        }

        const base = new Airtable({ apiKey: process.env.AIRTABLE_TOKEN }).base(process.env.AIRTABLE_BASE_ID);
        
        let derechos = [];
        
        // Intentar diferentes nombres de tabla
        const tablasPosibles = ['derechos', 'Derechos', 'derecho', 'Derecho'];
        
        for (let tabla of tablasPosibles) {
            try {
                const records = await base(tabla).select({ maxRecords: 50 }).firstPage();
                
                // Buscar campo que contenga los derechos
                const camposPosibles = ['Derecho', 'derecho', 'Nombre', 'nombre', 'Name', 'name'];
                
                for (let campo of camposPosibles) {
                    if (records.length > 0 && records[0].fields[campo]) {
                        derechos = records.map(record => record.fields[campo]).filter(derecho => derecho != null);
                        console.log(`✅ Derechos cargados desde tabla "${tabla}", campo "${campo}": ${derechos.length}`);
                        break;
                    }
                }
                
                if (derechos.length > 0) break;
            } catch (error) {
                // Continuar con la siguiente tabla
                continue;
            }
        }

        if (derechos.length === 0) {
            const opcionesPorDefecto = ['Derecho Fundamental', 'Derecho Civil', 'Derecho Laboral', 'Derecho Administrativo', 'Derecho Constitucional', 'Derecho Penal'];
            derechos = opcionesPorDefecto;
        }

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                derechos: derechos,
                totalRegistros: derechos.length
            })
        };

    } catch (error) {
        console.error('Error en derechos-invocado:', error);
        const opcionesPorDefecto = ['Derecho Fundamental', 'Derecho Civil', 'Derecho Laboral', 'Derecho Administrativo', 'Derecho Constitucional', 'Derecho Penal'];
        
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                derechos: opcionesPorDefecto,
                mensaje: 'Usando opciones por defecto por error: ' + error.message
            })
        };
    }
};