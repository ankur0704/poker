import postgres from 'postgres';

async function dropTables() {
    const sql = postgres('postgres://postgres:Welcome@123@localhost:5432/poker');
    try {
        console.log('Dropping table "tables"...');
        await sql`DROP TABLE IF EXISTS "tables" CASCADE`;
        console.log('Dropped "tables".');
    } catch (err) {
        console.error('Error dropping tables:', err);
    } finally {
        await sql.end();
    }
}

dropTables();
