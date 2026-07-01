export interface Prize {
  id: number;
  label: string;
  value: number;
  color: string;
}

export type GameState = 'idle' | 'spinning' | 'won';

export type AppView = 'registration' | 'payment' | 'game' | 'scratch' | 'bingo';

export interface UserData {
  name: string;
  email: string;
  betAmount: number;
  paymentMethod: string;
}
