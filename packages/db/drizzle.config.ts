import type { Config } from 'drizzle-kit';

export default {
    schema: './schema.ts',
    out: './drizzle',
    dialect: 'postgresql',
    dbCredentials: {
        url: process.env.DATABASE_URL || 'postgres://postgres:Welcome@123@localhost:5432/poker',
    },
} satisfies Config;
