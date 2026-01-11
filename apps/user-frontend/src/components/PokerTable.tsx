import { Card as CardType, GameState } from '@poker/types';
import { User } from 'lucide-react';

export const PokerTable = ({ gameState }: { gameState: GameState }) => {
    return (
        <div className="relative w-full aspect-video bg-emerald-900/20 rounded-[200px] border-[12px] border-zinc-900 shadow-2xl flex items-center justify-center">
            {/* Table Inner */}
            <div className="absolute inset-4 rounded-[180px] border-2 border-emerald-500/20 bg-emerald-800/10" />

            {/* Community Cards */}
            <div className="flex gap-2">
                {gameState.communityCards.map((card, i) => (
                    <div key={i} className="w-16 h-24 bg-white rounded-lg flex flex-col items-center justify-center text-black font-bold border-2 border-zinc-300">
                        <span className={card.suit === 'H' || card.suit === 'D' ? 'text-red-500' : 'text-black'}>
                            {card.rank}{card.suit}
                        </span>
                    </div>
                ))}
                {Array.from({ length: 5 - gameState.communityCards.length }).map((_, i) => (
                    <div key={i} className="w-16 h-24 bg-zinc-800/50 rounded-lg border-2 border-dashed border-zinc-700" />
                ))}
            </div>

            {/* Pot */}
            <div className="absolute top-1/4 transform -translate-y-1/2 bg-black/40 px-4 py-2 rounded-full border border-white/10 text-emerald-400 font-mono">
                POT: ${gameState.pot}
            </div>

            {/* Player Seats (Simplified 6-max layout) */}
            {[0, 1, 2, 3, 4, 5].map((index) => {
                const player = gameState.players.find(p => p.position === index);
                const positionClasses = [
                    "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2", // Bottom
                    "bottom-1/4 left-0 -translate-x-1/2", // Bottom Left
                    "top-1/4 left-0 -translate-x-1/2", // Top Left
                    "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2", // Top
                    "top-1/4 right-0 translate-x-1/2", // Top Right
                    "bottom-1/4 right-0 translate-x-1/2", // Bottom Right
                ];

                return (
                    <div key={index} className={`absolute ${positionClasses[index]} flex flex-col items-center gap-2`}>
                        <div className={`w-20 h-20 rounded-full border-4 ${player ? 'border-emerald-500 bg-zinc-900' : 'border-zinc-800 bg-zinc-900/50'} flex items-center justify-center relative`}>
                            {player ? (
                                <div className="text-center">
                                    <User className="w-8 h-8 mx-auto text-zinc-400" />
                                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-zinc-800 px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap">
                                        {player.username}
                                    </div>
                                </div>
                            ) : (
                                <button className="text-zinc-600 text-xs hover:text-white transition-colors">SIT</button>
                            )}
                        </div>
                        {player && player.bet > 0 && (
                            <div className="bg-emerald-500 text-black text-[10px] font-bold px-2 py-0.5 rounded-full">
                                ${player.bet}
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    );
};
