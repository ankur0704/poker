import postgres from 'postgres';

async function listColumns() {
    const sql = postgres('postgres://postgres:Welcome@123@localhost:5432/poker');
    try {
        const columns = await sql`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'tables' AND table_schema = 'public'`;
        console.log('Columns in "tables" table:', columns);
    } catch (err) {
        console.error('Error listing columns:', err);
    } finally {
        await sql.end();
    }
}

listColumns();
