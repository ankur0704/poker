import { Elysia, t } from 'elysia';
import { db, tables, users } from '@poker/db';
import { eq } from 'drizzle-orm';
import { cors } from '@elysiajs/cors';
import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'poker-secret-key-123');

const app = new Elysia({ strict: false })
    .use(cors({
        origin: (request) => true, // Allow all origins for dev
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
        exposeHeaders: ['Authorization'],
        credentials: true,
        maxAge: 86400,
    }))
    .onError(({ error, code }) => {
        console.error(`Status ${code}:`, error);
        return { error: error.message };
    })
    .get('/', () => 'Poker API')

    // Auth Routes
    .post('/auth/register', async ({ body }) => {
        const hashedPassword = await Bun.password.hash(body.password);
        try {
            const [newUser] = await db.insert(users).values({
                username: body.username,
                password: hashedPassword,
            }).returning();

            const token = await new SignJWT({ userId: newUser.id, username: newUser.username })
                .setProtectedHeader({ alg: 'HS256' })
                .setIssuedAt()
                .setExpirationTime('24h')
                .sign(JWT_SECRET);

            return { user: { id: newUser.id, username: newUser.username }, token };
        } catch (err: any) {
            return { error: 'Username already exists or database error' };
        }
    }, {
        body: t.Object({
            username: t.String(),
            password: t.String(),
        })
    })
    .post('/auth/login', async ({ body }) => {
        const [user] = await db.select().from(users).where(eq(users.username, body.username));
        if (!user) return { error: 'Invalid credentials' };

        const isMatch = await Bun.password.verify(body.password, user.password);
        if (!isMatch) return { error: 'Invalid credentials' };

        const token = await new SignJWT({ userId: user.id, username: user.username })
            .setProtectedHeader({ alg: 'HS256' })
            .setIssuedAt()
            .setExpirationTime('24h')
            .sign(JWT_SECRET);

        return { user: { id: user.id, username: user.username, balance: user.balance }, token };
    }, {
        body: t.Object({
            username: t.String(),
            password: t.String(),
        })
    })

    // Public Table Routes
    .get('/tables', async () => {
        return await db.select().from(tables).where(eq(tables.isActive, true));
    })

    // Protected Table Routes (Middleware)
    .derive(async ({ request }) => {
        const auth = request.headers.get('Authorization');
        if (!auth || !auth.startsWith('Bearer ')) return { user: null };

        try {
            const token = auth.split(' ')[1];
            const { payload } = await jwtVerify(token, JWT_SECRET);
            return { user: payload };
        } catch (err) {
            return { user: null };
        }
    })
    .post('/tables', async ({ body, user, set }) => {
        if (!user) {
            set.status = 401;
            return { error: 'Unauthorized' };
        }

        const [newTable] = await db.insert(tables).values({
            name: body.name,
            smallBlind: body.smallBlind,
            bigBlind: body.bigBlind,
            maxPlayers: body.maxPlayers,
        }).returning();
        return newTable;
    }, {
        body: t.Object({
            name: t.String(),
            smallBlind: t.Number(),
            bigBlind: t.Number(),
            maxPlayers: t.Optional(t.Number()),
        })
    })

    .get('/users/me', async ({ user, set }) => {
        if (!user) {
            set.status = 401;
            return { error: 'Unauthorized' };
        }
        const [userData] = await db.select().from(users).where(eq(users.id, user.userId as string));
        return userData;
    })

    .listen(3001);

console.log(`🚀 API Backend is running at ${app.server?.hostname}:${app.server?.port}`);
