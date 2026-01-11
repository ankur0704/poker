import { useState } from 'react';

interface LoginProps {
    onLogin: (token: string, user: any) => void;
}

export function Login({ onLogin }: LoginProps) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isRegister, setIsRegister] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const endpoint = isRegister ? 'register' : 'login';
        try {
            const res = await fetch(`http://localhost:3001/auth/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });
            const data = await res.json();
            if (data.token) {
                onLogin(data.token, data.user);
            } else {
                setError(data.error || 'Something went wrong');
            }
        } catch (err) {
            setError('Failed to connect to backend');
        }
    };

    return (
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-2xl">
                <h1 className="text-3xl font-bold text-white mb-2 text-center tracking-tight">POKER <span className="text-emerald-500">ROYALE</span></h1>
                <p className="text-zinc-400 mb-8 text-center">{isRegister ? 'Join the elite table' : 'Sign in to play'}</p>

                {error && <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-lg mb-6 text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-zinc-400 mb-1.5">Username</label>
                        <input
                            type="text"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-zinc-400 mb-1.5">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl mt-4 transition-colors shadow-lg shadow-emerald-900/20"
                    >
                        {isRegister ? 'Create Account' : 'Sign In'}
                    </button>
                </form>

                <p className="mt-6 text-center text-zinc-500 text-sm">
                    {isRegister ? 'Already have an account?' : 'New to Poker Royale?'}
                    <button
                        onClick={() => setIsRegister(!isRegister)}
                        className="ml-1 text-emerald-500 hover:underline"
                    >
                        {isRegister ? 'Login' : 'Register Now'}
                    </button>
                </p>
            </div>
        </div>
    );
}
