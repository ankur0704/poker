import { Card, GameState, Player, Rank, Suit } from '@poker/types';

export const createDeck = (): Card[] => {
    const suits: Suit[] = ['H', 'D', 'C', 'S'];
    const ranks: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    const deck: Card[] = [];

    for (const suit of suits) {
        for (const rank of ranks) {
            deck.push({ suit, rank });
        }
    }

    return shuffle(deck);
};

const shuffle = <T>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

export const evaluateHand = (cards: Card[]): { score: number; name: string } => {
    // TODO: Implement full hand evaluation logic
    return { score: 0, name: 'High Card' };
};

export class PokerGame {
    private deck: Card[] = [];
    private state: GameState;

    constructor(tableId: string, players: Player[]) {
        this.state = {
            tableId,
            players,
            communityCards: [],
            pot: 0,
            currentTurn: null,
            dealerPosition: 0,
            status: 'WAITING',
            lastAction: null,
        };
    }

    public startNewHand() {
        if (this.state.players.length < 2) return;

        this.deck = createDeck();
        this.state.communityCards = [];
        this.state.pot = 0;
        this.state.status = 'DEALING';
        this.state.dealerPosition = (this.state.dealerPosition + 1) % this.state.players.length;

        this.dealCards();
        this.postBlinds();
        this.state.currentTurn = this.state.players[(this.state.dealerPosition + 3) % this.state.players.length].id;
        this.state.status = 'PRE_FLOP';
    }

    private postBlinds() {
        const sbPos = (this.state.dealerPosition + 1) % this.state.players.length;
        const bbPos = (this.state.dealerPosition + 2) % this.state.players.length;

        const sb = this.state.players[sbPos];
        const bb = this.state.players[bbPos];

        const sbAmount = 10; // TODO: Get from table config
        const bbAmount = 20;

        sb.bet = sbAmount;
        sb.balance -= sbAmount;
        bb.bet = bbAmount;
        bb.balance -= bbAmount;

        this.state.pot = sbAmount + bbAmount;
    }

    private dealCards() {
        for (const player of this.state.players) {
            player.cards = [this.deck.pop()!, this.deck.pop()!];
            player.isFolded = false;
            player.bet = 0;
        }
    }

    public handleAction(playerId: string, action: 'FOLD' | 'CHECK' | 'CALL' | 'RAISE', amount?: number) {
        const player = this.state.players.find(p => p.id === playerId);
        if (!player || this.state.currentTurn !== playerId) return;

        switch (action) {
            case 'FOLD':
                player.isFolded = true;
                break;
            case 'CALL': {
                const maxBet = Math.max(...this.state.players.map(p => p.bet));
                const callAmount = maxBet - player.bet;
                player.balance -= callAmount;
                player.bet += callAmount;
                this.state.pot += callAmount;
                break;
            }
            case 'RAISE':
                if (amount) {
                    const raiseAmount = amount - player.bet;
                    player.balance -= raiseAmount;
                    player.bet += raiseAmount;
                    this.state.pot += raiseAmount;
                }
                break;
        }

        this.nextTurn();
    }

    private nextTurn() {
        const activePlayers = this.state.players.filter(p => !p.isFolded);
        if (activePlayers.length === 1) {
            this.endHand(activePlayers[0]);
            return;
        }

        const currentIndex = this.state.players.findIndex(p => p.id === this.state.currentTurn);
        let nextIndex = (currentIndex + 1) % this.state.players.length;

        while (this.state.players[nextIndex].isFolded) {
            nextIndex = (nextIndex + 1) % this.state.players.length;
        }

        this.state.currentTurn = this.state.players[nextIndex].id;

        if (this.isBettingRoundOver()) {
            this.advanceStreet();
        }
    }

    private isBettingRoundOver(): boolean {
        const activePlayers = this.state.players.filter(p => !p.isFolded);
        const maxBet = Math.max(...activePlayers.map(p => p.bet));
        return activePlayers.every(p => p.bet === maxBet);
    }

    private advanceStreet() {
        this.state.players.forEach(p => p.bet = 0);

        switch (this.state.status) {
            case 'PRE_FLOP':
                this.state.communityCards.push(this.deck.pop()!, this.deck.pop()!, this.deck.pop()!);
                this.state.status = 'FLOP';
                break;
            case 'FLOP':
                this.state.communityCards.push(this.deck.pop()!);
                this.state.status = 'TURN';
                break;
            case 'TURN':
                this.state.communityCards.push(this.deck.pop()!);
                this.state.status = 'RIVER';
                break;
            case 'RIVER':
                this.state.status = 'SHOWDOWN';
                this.showdown();
                break;
        }
    }

    private showdown() {
        // Simple showdown: first active player wins for now
        const winner = this.state.players.find(p => !p.isFolded);
        if (winner) this.endHand(winner);
    }

    private endHand(winner: Player) {
        winner.balance += this.state.pot;
        this.state.pot = 0;
        this.state.status = 'WAITING';
        this.state.currentTurn = null;
    }

    public getGameState(): GameState {
        return this.state;
    }
}
