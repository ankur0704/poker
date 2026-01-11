import { PokerGame } from '@poker/engine';
import { GameState, Player } from '@poker/types';
import { ServerWebSocket } from 'bun';

const games = new Map<string, PokerGame>();
const timers = new Map<string, any>();

const server = Bun.serve<{ tableId?: string, userId: string }>({
    port: 3002,
    fetch(req, server) {
        const url = new URL(req.url);
        const userId = url.searchParams.get('userId') || Math.random().toString(36).substring(7);

        if (server.upgrade(req, { data: { userId } })) {
            return;
        }
        return new Response("Upgrade failed :(", { status: 500 });
    },
    websocket: {
        open(ws) {
            console.log(`User ${ws.data.userId} connected`);
        },
        message(ws, message) {
            const data = JSON.parse(message as string);

            switch (data.type) {
                case 'JOIN_TABLE':
                    ws.subscribe(`table:${data.tableId}`);
                    ws.data.tableId = data.tableId;
                    console.log(`User ${ws.data.userId} joined room ${data.tableId}`);
                    break;

                case 'SIT_DOWN': {
                    const tableId = ws.data.tableId;
                    if (!tableId) return;

                    let game = games.get(tableId);
                    if (!game) {
                        game = new PokerGame(tableId, []);
                        games.set(tableId, game);
                    }

                    const state = game.getGameState();
                    if (state.players.length >= 9) return; // Full

                    const newPlayer: Player = {
                        id: ws.data.userId,
                        username: `Player_${ws.data.userId.substring(0, 4)}`,
                        balance: 1000,
                        bet: 0,
                        cards: [],
                        isFolded: false,
                        isAllIn: false,
                        position: state.players.length,
                    };

                    state.players.push(newPlayer);

                    if (state.players.length >= 2 && state.status === 'WAITING') {
                        game.startNewHand();
                        startTurnTimer(tableId, game);
                    }

                    broadcastState(tableId, game);
                    break;
                }

                case 'ACTION': {
                    const tableId = ws.data.tableId;
                    const game = games.get(tableId!);
                    if (!game) return;

                    game.handleAction(ws.data.userId, data.action, data.amount);

                    // Reset timer on action
                    clearTimeout(timers.get(tableId!));
                    if (game.getGameState().currentTurn) {
                        startTurnTimer(tableId!, game);
                    }

                    broadcastState(tableId!, game);
                    break;
                }
            }
        },
        close(ws) {
            console.log(`User ${ws.data.userId} disconnected`);
        },
    },
});

function startTurnTimer(tableId: string, game: PokerGame) {
    clearTimeout(timers.get(tableId));
    const timer = setTimeout(() => {
        const state = game.getGameState();
        if (state.currentTurn) {
            console.log(`Timeout for player ${state.currentTurn}`);
            game.handleAction(state.currentTurn, 'FOLD');
            broadcastState(tableId, game);

            if (game.getGameState().currentTurn) {
                startTurnTimer(tableId, game);
            }
        }
    }, 30000); // 30 seconds
    timers.set(tableId, timer);
}

function broadcastState(tableId: string, game: PokerGame) {
    server.publish(`table:${tableId}`, JSON.stringify({
        type: 'GAME_STATE',
        state: game.getGameState()
    }));
}

console.log(`🚀 WS Backend is running at ${server.hostname}:${server.port}`);
