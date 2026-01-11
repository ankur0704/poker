import { pgTable, text, timestamp, integer, uuid, boolean, decimal } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
    id: uuid('id').primaryKey().defaultRandom(),
    username: text('username').notNull().unique(),
    password: text('password').notNull(),
    balance: decimal('balance', { precision: 12, scale: 2 }).notNull().default('1000.00'),
    createdAt: timestamp('created_at').defaultNow(),
});

export const tables = pgTable('game_tables', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    smallBlind: integer('small_blind').notNull(),
    bigBlind: integer('big_blind').notNull(),
    maxPlayers: integer('max_players').notNull().default(9),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow(),
});

export const tableSessions = pgTable('table_sessions', {
    id: uuid('id').primaryKey().defaultRandom(),
    tableId: uuid('table_id').references(() => tables.id),
    userId: uuid('user_id').references(() => users.id),
    seatIndex: integer('seat_index').notNull(),
    chips: decimal('chips', { precision: 12, scale: 2 }).notNull(),
    status: text('status').notNull().default('SITTING'), // SITTING, PLAYING, FOUL
    joinedAt: timestamp('joined_at').defaultNow(),
});
