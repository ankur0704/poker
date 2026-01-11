import postgres from 'postgres';

async function listTables() {
    const sql = postgres('postgres://postgres:Welcome@123@localhost:5432/poker');
    try {
        const tables = await sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`;
        console.log('Tables in "poker" database:', tables.map(t => t.table_name));
    } catch (err) {
        console.error('Error listing tables:', err);
    } finally {
        await sql.end();
    }
}

listTables();
