import { useState, useEffect } from 'react'
import { Plus, Settings, LogOut } from 'lucide-react'
import { Login } from './components/Login'

function App() {
    const [name, setName] = useState('')
    const [sb, setSb] = useState(10)
    const [bb, setBb] = useState(20)
    const [maxPlayers, setMaxPlayers] = useState(9)
    const [loading, setLoading] = useState(false)
    const [token, setToken] = useState<string | null>(localStorage.getItem('adminToken'))
    const [user, setUser] = useState<any>(null)

    const handleLogin = (newToken: string, userData: any) => {
        setToken(newToken)
        setUser(userData)
        localStorage.setItem('adminToken', newToken)
    }

    const handleLogout = () => {
        setToken(null)
        setUser(null)
        localStorage.removeItem('adminToken')
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!token) return;

        setLoading(true)
        try {
            const res = await fetch('http://localhost:3001/tables', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name, smallBlind: sb, bigBlind: bb, maxPlayers }),
            })
            const data = await res.json()
            if (res.ok) {
                alert('Table created successfully!')
                setName('')
            } else {
                alert(data.error || 'Failed to create table')
                if (res.status === 401) handleLogout();
            }
        } catch (err) {
            console.error(err)
            alert('Connection error')
        } finally {
            setLoading(false)
        }
    }

    if (!token) {
        return <Login onLogin={handleLogin} />
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-white p-8">
            <div className="max-w-4xl mx-auto">
                <header className="flex justify-between items-center mb-12">
                    <div>
                        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                        <p className="text-zinc-400">Welcome, {user?.username || 'Admin'}</p>
                    </div>
                    <div className="flex gap-4">
                        <Settings className="w-6 h-6 text-zinc-500 hover:text-white cursor-pointer transition-colors" />
                        <LogOut
                            onClick={handleLogout}
                            className="w-6 h-6 text-zinc-500 hover:text-red-500 cursor-pointer transition-colors"
                        />
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <section className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl">
                        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                            <Plus className="w-5 h-5 text-emerald-500" />
                            Create New Table
                        </h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-zinc-400 mb-1.5">Table Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-white"
                                    placeholder="The High Roller Room"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-zinc-400 mb-1.5">Small Blind ($)</label>
                                    <input
                                        type="number"
                                        value={sb}
                                        onChange={e => setSb(Number(e.target.value))}
                                        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-white"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-zinc-400 mb-1.5">Big Blind ($)</label>
                                    <input
                                        type="number"
                                        value={bb}
                                        onChange={e => setBb(Number(e.target.value))}
                                        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-white"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-zinc-400 mb-1.5">Max Players</label>
                                <select
                                    value={maxPlayers}
                                    onChange={e => setMaxPlayers(Number(e.target.value))}
                                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-white"
                                >
                                    <option value={2}>2 (Heads Up)</option>
                                    <option value={6}>6 (Short Handed)</option>
                                    <option value={9}>9 (Full Ring)</option>
                                </select>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl mt-4 transition-colors"
                            >
                                {loading ? 'Creating...' : 'Create Table'}
                            </button>
                        </form>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold mb-6">Active Environments</h2>
                        <div className="space-y-4">
                            <div className="bg-zinc-900/50 border border-zinc-800/50 p-6 rounded-2xl flex justify-between items-center italic text-zinc-500">
                                Table analytics coming soon...
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}

export default App
