import { db, tables } from './index';

async function testInsert() {
    try {
        const result = await db.insert(tables).values({
            name: 'Test Table 2',
            smallBlind: 10,
            bigBlind: 20,
            maxPlayers: 9,
        }).returning();
        console.log('Insert successful:', result);
    } catch (err) {
        console.error('Insert failed:', err);
    } finally {
        process.exit(0);
    }
}

testInsert();
