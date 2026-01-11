import postgres from 'postgres';

async function createDatabase() {
    const sql = postgres('postgres://postgres:Welcome@123@localhost:5432/postgres');

    try {
        const result = await sql`SELECT 1 FROM pg_database WHERE datname = 'poker'`;
        if (result.length === 0) {
            console.log('Creating database "poker"...');
            await sql`CREATE DATABASE poker`;
            console.log('Database "poker" created successfully.');
        } else {
            console.log('Database "poker" already exists.');
        }
    } catch (err) {
        console.error('Error creating database:', err);
    } finally {
        await sql.end();
    }
}

createDatabase();
