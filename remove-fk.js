// remove-fk-direct.js - MÉTODO DIRETO
const sequelize = require('./db/connection');

async function removeFKDirect() {
    console.log('=== MÉTODO DIRETO PARA REMOVER FK ===\n');
    
    try {
        // 1. Entrar no modo "raw" - desativar tudo
        await sequelize.query('PRAGMA foreign_keys = OFF');
        console.log('✅ FKs desativadas\n');
        
        // 2. Ver FK atual
        console.log('2. Verificando FK atual...');
        try {
            const fkResult = await sequelize.query('PRAGMA foreign_key_list(comentarios)');
            const fks = fkResult[0];
            console.log(`FKs encontradas: ${fks.length}`);
            if (fks.length > 0) {
                console.log('Detalhes da FK:', JSON.stringify(fks[0], null, 2));
            }
        } catch (e) {
            console.log('Não consegui verificar FKs:', e.message);
        }
        console.log('\n');
        
        // 3. SOLUÇÃO: Recriar a tabela manualmente SEM a constraint
        console.log('3. Recriando tabela sem constraints...\n');
        
        // Passo 1: Fazer backup dos dados
        console.log('   Passo 1: Backup dos dados...');
        let backupData;
        try {
            const result = await sequelize.query('SELECT * FROM comentarios');
            backupData = result[0];
            console.log(`   ✅ ${backupData.length} registros backupados\n`);
        } catch (e) {
            console.log(`   ❌ Erro no backup: ${e.message}`);
            backupData = [];
        }
        
        // Passo 2: Dropar tabela atual
        console.log('   Passo 2: Removendo tabela atual...');
        try {
            await sequelize.query('DROP TABLE comentarios');
            console.log('   ✅ Tabela removida\n');
        } catch (e) {
            console.log(`   ⚠️  Não consegui dropar: ${e.message}`);
            console.log('   Tentando com IF EXISTS...');
            await sequelize.query('DROP TABLE IF EXISTS comentarios');
            console.log('   ✅ Tabela removida (com IF EXISTS)\n');
        }
        
        // Passo 3: Criar nova tabela
        console.log('   Passo 3: Criando nova tabela...');
        await sequelize.query(`
            CREATE TABLE comentarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                livroId INTEGER NOT NULL,
                userId INTEGER NOT NULL,
                texto TEXT NOT NULL,
                isDonoLivro BOOLEAN DEFAULT 0,
                comentarioPaiId INTEGER,
                profundidade INTEGER DEFAULT 0,
                createdAt DATETIME,
                updatedAt DATETIME
            )
        `);
        console.log('   ✅ Nova tabela criada\n');
        
        // Passo 4: Restaurar dados se houver backup
        if (backupData.length > 0) {
            console.log('   Passo 4: Restaurando dados...');
            
            // Usar transação para restaurar mais rápido
            await sequelize.query('BEGIN TRANSACTION');
            
            try {
                for (const row of backupData) {
                    await sequelize.query(`
                        INSERT INTO comentarios 
                        (livroId, userId, texto, isDonoLivro, comentarioPaiId, profundidade, createdAt, updatedAt)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    `, {
                        replacements: [
                            row.livroId,
                            row.userId,
                            row.texto,
                            row.isDonoLivro ? 1 : 0,
                            row.comentarioPaiId,
                            row.profundidade || 0,
                            row.createdAt,
                            row.updatedAt
                        ]
                    });
                }
                
                await sequelize.query('COMMIT');
                console.log(`   ✅ ${backupData.length} registros restaurados\n`);
            } catch (restoreError) {
                await sequelize.query('ROLLBACK');
                console.log(`   ❌ Erro ao restaurar: ${restoreError.message}\n`);
            }
        }
        
        // 4. Verificar resultado
        console.log('4. Verificando resultado...');
        const [finalFks] = await sequelize.query('PRAGMA foreign_key_list(comentarios)');
        console.log(`   FKs na nova tabela: ${finalFks.length}\n`);
        
        if (finalFks.length === 0) {
            console.log('   🎉 SUCESSO! Tabela sem FKs!\n');
        } else {
            console.log('   ❌ Ainda há FKs! Detalhes:', finalFks);
        }
        
        // 5. Reativar FKs
        console.log('5. Reativando foreign keys...');
        await sequelize.query('PRAGMA foreign_keys = ON');
        console.log('✅ FKs reativadas\n');
        
        console.log('✨✨✨ PROCESSO FINALIZADO ✨✨✨\n');
        console.log('A tabela comentarios foi recriada SEM foreign key constraints.');
        console.log('Agora você pode excluir comentários normalmente!');
        
    } catch (error) {
        console.error('\n💥 ERRO FATAL:', error.message);
        
        // Tentar reativar FKs
        try {
            await sequelize.query('PRAGMA foreign_keys = ON');
        } catch (e) {}
    }
}

// Executar
removeFKDirect();