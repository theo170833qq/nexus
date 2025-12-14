
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  CONSULTANT = 'CONSULTANT',
  MARKET_TRENDS = 'MARKET_TRENDS',
  MARKETING_STUDIO = 'MARKETING_STUDIO',
  SWOT_ANALYZER = 'SWOT_ANALYZER',
  PROFILE_SETTINGS = 'PROFILE_SETTINGS',
  ADMIN_USERS = 'ADMIN_USERS' // Nova tela
}

export interface User {
  id: string;
  name: string;
  email: string;
  company?: string;
  role?: string;
  avatar?: string;
  token: string;
  status?: 'Ativo' | 'Inativo';
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isError?: boolean;
}

export interface TrendResult {
  title: string;
  summary: string;
  sources: { title: string; uri: string }[];
}

export interface MarketingTemplate {
  id: string;
  name: string;
  description: string;
  promptTemplate: string;
}

export interface SwotData {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  analysis: string;
}

// Novos tipos para o Dashboard
export interface DashboardKPI {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  iconType: 'DollarSign' | 'Users' | 'Activity' | 'TrendingUp';
  color: string;
  bg: string;
}

export interface ChartDataPoint {
  name: string;
  receita: number;
  custo: number;
}

export interface Transaction {
  id: number;
  client: string;
  service: string;
  amount: string;
  status: 'Confirmado' | 'Pendente' | 'Processando';
  date: string;
}

export interface DashboardData {
  kpis: DashboardKPI[];
  chartData: ChartDataPoint[];
  transactions: Transaction[];
  currentMonth: string;
}
