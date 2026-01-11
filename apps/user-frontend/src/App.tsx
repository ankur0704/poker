import { useEffect, useState, useRef } from 'react'
import { Users, Wallet, ArrowLeft, LogOut } from 'lucide-react'
import { PokerTable } from './components/PokerTable'
import { GameState } from '@poker/types'
import { Login } from './components/Login'

interface Table {
    id: string;
    name: string;
    smallBlind: number;
    bigBlind: number;
    maxPlayers: number;
}

function App() {
    const [tables, setTables] = useState<Table[]>([])
    const [currentTable, setCurrentTable] = useState<Table | null>(null)
    const [loading, setLoading] = useState(true)
    const [gameState, setGameState] = useState<GameState | null>(null)
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'))
    const [user, setUser] = useState<any>(null)
    const ws = useRef<WebSocket | null>(null)

    useEffect(() => {
        if (token) {
            // Fetch user profile
            fetch('http://localhost:3001/users/me', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => {
                    if (data.error) handleLogout();
                    else setUser(data);
                })
                .catch(() => handleLogout());
        }
    }, [token])

    useEffect(() => {
        if (!currentTable && token) {
            setLoading(true)
            fetch('http://localhost:3001/tables')
                .then(res => res.json())
                .then(data => {
                    setTables(Array.isArray(data) ? data : [])
                    setLoading(false)
                })
                .catch(err => {
                    console.error(err)
                    setLoading(false)
                })
        }
    }, [currentTable, token])

    const handleLogin = (newToken: string, userData: any) => {
        setToken(newToken)
        setUser(userData)
        localStorage.setItem('token', newToken)
    }

    const handleLogout = () => {
        setToken(null)
        setUser(null)
        localStorage.removeItem('token')
        ws.current?.close()
        setCurrentTable(null)
    }

    const joinTable = (table: Table) => {
        setCurrentTable(table)

        // Connect to WebSocket
        const socket = new WebSocket(`ws://localhost:3002?userId=${user.id}`);
        ws.current = socket;

        socket.onopen = () => {
            socket.send(JSON.stringify({ type: 'JOIN_TABLE', tableId: table.id }));
        };

        socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'GAME_STATE') {
                setGameState(data.state);
            }
        };
    }

    const handleSitDown = () => {
        ws.current?.send(JSON.stringify({ type: 'SIT_DOWN' }));
    }

    const sendAction = (action: string, amount?: number) => {
        ws.current?.send(JSON.stringify({ type: 'ACTION', action, amount }));
    }

    if (!token) {
        return <Login onLogin={handleLogin} />
    }

    if (currentTable) {
        return (
            <div className="min-h-screen p-8 max-w-6xl mx-auto flex flex-col">
                <header className="flex justify-between items-center mb-8">
                    <button
                        onClick={() => {
                            ws.current?.close();
                            setCurrentTable(null);
                        }}
                        className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Back to Lobby
                    </button>
                    <div className="text-center">
                        <h1 className="text-2xl font-bold">{currentTable.name}</h1>
                        <p className="text-zinc-500 text-sm">${currentTable.smallBlind}/${currentTable.bigBlind} Blinds</p>
                    </div>
                    <div className="w-24" /> {/* Spacer */}
                </header>

                <main className="flex-grow flex items-center justify-center py-12 relative">
                    {gameState ? (
                        <PokerTable gameState={gameState} />
                    ) : (
                        <div className="text-zinc-500">Connecting to game server...</div>
                    )}

                    {gameState && !gameState.players.find(p => p.id === user.id) && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-10 rounded-3xl">
                            <button
                                onClick={handleSitDown}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-12 py-4 rounded-2xl font-bold text-xl shadow-2xl transition-all hover:scale-105"
                            >
                                SIT AT TABLE
                            </button>
                        </div>
                    )}
                </main>

                <footer className="h-32 bg-zinc-900/50 border-t border-zinc-800 rounded-t-3xl p-6 flex justify-center gap-4">
                    <button
                        onClick={() => sendAction('FOLD')}
                        className="px-8 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl font-bold transition-colors disabled:opacity-50"
                        disabled={gameState?.currentTurn !== user.id}
                    >
                        FOLD
                    </button>
                    <button
                        onClick={() => sendAction('CHECK')}
                        className="px-8 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl font-bold transition-colors disabled:opacity-50"
                        disabled={gameState?.currentTurn !== user.id}
                    >
                        CHECK
                    </button>
                    <button
                        onClick={() => sendAction('CALL')}
                        className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold transition-colors disabled:opacity-50"
                        disabled={gameState?.currentTurn !== user.id}
                    >
                        CALL
                    </button>
                    <div className="h-full w-px bg-zinc-800 mx-2" />
                    <div className="flex bg-zinc-800 rounded-xl p-1 gap-1">
                        <input
                            id="raiseAmount"
                            type="number"
                            className="bg-transparent w-20 px-3 focus:outline-none font-mono text-white"
                            defaultValue={currentTable.bigBlind * 2}
                        />
                        <button
                            onClick={() => {
                                const amount = Number((document.getElementById('raiseAmount') as HTMLInputElement).value);
                                sendAction('RAISE', amount);
                            }}
                            className="px-6 py-2 bg-zinc-700 hover:bg-zinc-600 rounded-lg font-bold transition-colors disabled:opacity-50"
                            disabled={gameState?.currentTurn !== user.id}
                        >
                            RAISE
                        </button>
                    </div>
                </footer>
            </div>
        )
    }

    return (
        <div className="min-h-screen p-8 max-w-6xl mx-auto">
            <header className="flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
                        Poker Royale
                    </h1>
                    <p className="text-zinc-500">Welcome back, {user?.username}</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-4 bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800">
                        <Wallet className="w-5 h-5 text-emerald-500" />
                        <span className="font-mono text-lg text-white">${parseFloat(user?.balance || '0').toLocaleString()}</span>
                    </div>
                    <LogOut
                        onClick={handleLogout}
                        className="w-6 h-6 text-zinc-500 hover:text-red-500 cursor-pointer transition-colors"
                    />
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <p className="text-zinc-500 italic">Finding active tables...</p>
                ) : tables.length > 0 ? (
                    tables.map(table => (
                        <div key={table.id} className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl hover:border-zinc-700 transition-all group">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-xl font-semibold text-white">{table.name}</h3>
                                <span className="bg-emerald-500/10 text-emerald-500 text-xs px-2 py-1 rounded-full border border-emerald-500/20">
                                    Active
                                </span>
                            </div>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-zinc-400">
                                    <span>Blinds</span>
                                    <span className="text-white">${table.smallBlind}/${table.bigBlind}</span>
                                </div>
                                <div className="flex justify-between text-zinc-400">
                                    <span>Players</span>
                                    <div className="flex items-center gap-1.5 text-white">
                                        <Users className="w-4 h-4 text-emerald-500" />
                                        <span>0/{table.maxPlayers}</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => joinTable(table)}
                                className="w-full bg-zinc-100 text-black font-semibold py-3 rounded-xl hover:bg-white transition-colors"
                            >
                                Join Table
                            </button>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full py-20 text-center border-2 border-dashed border-zinc-800 rounded-2xl">
                        <p className="text-zinc-500">No active tables found at the moment.</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default App
