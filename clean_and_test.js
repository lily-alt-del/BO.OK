// clean-fixed.js
const sequelize = require('./db/connection');

async function cleanFixed() {
    console.log('=== LIMPEZA CORRIGIDA ===\n');
    
    try {
        // 1. Limpar tabelas antigas
        console.log('1. Limpando tabelas temporárias...');
        const drops = [
            'comentarios_backup',
            'comentarios_temp', 
            'comentarios_new',
            'comentarios_old'
        ];
        
        for (const table of drops) {
            try {
                await sequelize.query(`DROP TABLE IF EXISTS ${table}`);
                console.log(`   ✅ ${table} removida`);
            } catch (e) {
                console.log(`   ⚠️  ${table}: ${e.message}`);
            }
        }
        
        console.log('\n2. Verificando tabela comentarios...');
        
        // Verificar se existe
        const checkResult = await sequelize.query(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='comentarios'"
        );
        
        // Forma CORRETA de acessar
        const tabelaExiste = checkResult[0] && checkResult[0].length > 0;
        
        if (tabelaExiste) {
            console.log('   ✅ Tabela existe');
            
            // Ver FKs
            const fkResult = await sequelize.query('PRAGMA foreign_key_list(comentarios)');
            console.log(`   Foreign Keys: ${fkResult[0].length}`);
            
            // Ver dados
            const dataResult = await sequelize.query('SELECT * FROM comentarios');
            const registros = dataResult[0];
            console.log(`   Registros: ${registros.length}`);
            
            if (registros.length > 0) {
                console.log('\n   Primeiro registro:');
                console.log('   ', registros[0]);
            }
        } else {
            console.log('   ❌ Tabela não existe');
        }
        
        console.log('\n✨ LIMPEZA CONCLUÍDA!');
        
    } catch (error) {
        console.error('❌ ERRO:', error.message);
    }
}

cleanFixed();