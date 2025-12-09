// debug-tables.js
const sequelize = require('./db/connection');

async function debugTables() {
    console.log('=== DEBUG DO BANCO DE DADOS ===\n');
    
    try {
        // 1. Testar conexão
        console.log('1. Testando conexão...');
        await sequelize.authenticate();
        console.log('✅ Conexão OK\n');
        
        // 2. Listar TODAS as tabelas
        console.log('2. Listando todas as tabelas...');
        const tablesResult = await sequelize.query(
            "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
        );
        
        console.log('Resultado CRU do Sequelize:');
        console.log(JSON.stringify(tablesResult, null, 2));
        console.log('\n');
        
        // O Sequelize retorna [resultados, metadata]
        // Vamos ver como está estruturado
        console.log('Tipo do resultado:', typeof tablesResult);
        console.log('É array?', Array.isArray(tablesResult));
        console.log('Tamanho do array:', tablesResult.length);
        
        if (Array.isArray(tablesResult)) {
            console.log('\nElemento 0 (dados):');
            console.log('Tipo:', typeof tablesResult[0]);
            console.log('É array?', Array.isArray(tablesResult[0]));
            if (tablesResult[0]) {
                console.log('Tamanho:', tablesResult[0].length);
                console.log('Conteúdo:', JSON.stringify(tablesResult[0], null, 2));
            }
            
            console.log('\nElemento 1 (metadata):');
            console.log('Tipo:', typeof tablesResult[1]);
            console.log('Conteúdo:', JSON.stringify(tablesResult[1], null, 2));
        }
        
        // 3. Verificar tabela comentarios
        console.log('\n3. Verificando tabela comentarios...');
        try {
            const comentariosCheck = await sequelize.query(
                "SELECT name FROM sqlite_master WHERE type='table' AND name='comentarios'"
            );
            console.log('Resultado da query:', JSON.stringify(comentariosCheck, null, 2));
            
            // Forma segura de acessar
            const comentariosExists = Array.isArray(comentariosCheck) && 
                                    comentariosCheck[0] && 
                                    Array.isArray(comentariosCheck[0]) &&
                                    comentariosCheck[0].length > 0;
            
            console.log('Tabela comentarios existe?', comentariosExists);
            
            if (comentariosExists) {
                console.log('\n4. Estrutura da tabela comentarios:');
                const estrutura = await sequelize.query('PRAGMA table_info(comentarios)');
                console.log('Estrutura:', JSON.stringify(estrutura, null, 2));
                
                console.log('\n5. Foreign keys:');
                const fks = await sequelize.query('PRAGMA foreign_key_list(comentarios)');
                console.log('FKs:', JSON.stringify(fks, null, 2));
                
                console.log('\n6. Contagem de registros:');
                const count = await sequelize.query('SELECT COUNT(*) as total FROM comentarios');
                console.log('Count:', JSON.stringify(count, null, 2));
            }
        } catch (e) {
            console.log('Erro ao verificar comentarios:', e.message);
        }
        
    } catch (error) {
        console.error('❌ ERRO:', error.message);
        console.error('Stack:', error.stack);
    }
}

debugTables();