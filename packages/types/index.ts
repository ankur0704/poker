export type Suit = 'H' | 'D' | 'C' | 'S';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  suit: Suit;
  rank: Rank;
}

export interface Player {
  id: string;
  username: string;
  balance: number;
  bet: number;
  cards: Card[];
  isFolded: boolean;
  isAllIn: boolean;
  position: number;
}

export interface TableConfig {
  id: string;
  name: string;
  smallBlind: number;
  bigBlind: number;
  maxPlayers: number;
}

export type GameStatus = 'WAITING' | 'DEALING' | 'PRE_FLOP' | 'FLOP' | 'TURN' | 'RIVER' | 'SHOWDOWN';

export interface GameState {
  tableId: string;
  players: Player[];
  communityCards: Card[];
  pot: number;
  currentTurn: string | null; // player id
  dealerPosition: number;
  status: GameStatus;
  lastAction: string | null;
}
