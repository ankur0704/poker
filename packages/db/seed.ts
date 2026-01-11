import { db, tables } from './index';

async function seed() {
    console.log('Seeding database...');

    await db.insert(tables).values([
        { name: 'The Lounge', smallBlind: 1, bigBlind: 2, maxPlayers: 9 },
        { name: 'High Stakes Room', smallBlind: 50, bigBlind: 100, maxPlayers: 6 },
        { name: 'Heads Up Duel', smallBlind: 10, bigBlind: 20, maxPlayers: 2 },
    ]);

    console.log('Done.');
    process.exit(0);
}

seed();
