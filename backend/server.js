/**
 * BACKEND EXEMPLO - NEXUS API
 * 
 * Este arquivo contém um servidor Node.js completo que atende às requisições do seu Frontend.
 * Para usar:
 * 1. Crie uma nova pasta fora do projeto frontend.
 * 2. Cole este arquivo lá como 'server.js'.
 * 3. Rode: npm init -y
 * 4. Rode: npm install express cors body-parser jsonwebtoken
 * 5. Rode: node server.js
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'sua_chave_secreta_super_segura'; // Em produção, use variáveis de ambiente

// Middlewares
app.use(cors()); // Permite que o Frontend acesse este Backend
app.use(bodyParser.json());

// --- DADOS FAKE (SIMULANDO BANCO DE DADOS) ---
// Em produção, isso seria substituído por uma conexão PostgreSQL ou MongoDB
const MOCK_DB = {
  users: [
    { 
      id: '1', 
      email: 'admin@nexus.ai', 
      password: '123', 
      name: 'Admin Usuário', 
      company: 'Nexus HQ', 
      role: 'Super Admin',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
      status: 'Ativo'
    },
    { 
      id: '2', 
      email: 'cliente@empresa.com', 
      password: '123', 
      name: 'Cliente Exemplo', 
      company: 'Empresa Teste', 
      role: 'Gerente',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Cliente',
      status: 'Ativo'
    }
  ],
  dashboard: {
    currentMonth: 'Mar, 2024 (Real)',
    kpis: [
      { label: 'Receita Total', value: 'R$ 150.000', change: '+15%', isPositive: true, iconType: 'DollarSign', color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
      { label: 'Novos Leads', value: '1,500', change: '+5%', isPositive: true, iconType: 'Users', color: 'text-blue-600', bg: 'bg-blue-500/10' },
      { label: 'Custo Operacional', value: 'R$ 30.000', change: '-5%', isPositive: true, iconType: 'Activity', color: 'text-violet-600', bg: 'bg-violet-500/10' },
      { label: 'Taxa de Conversão', value: '5.2%', change: '+1.2%', isPositive: true, iconType: 'TrendingUp', color: 'text-orange-600', bg: 'bg-orange-500/10' },
    ],
    chartData: [
      { name: '01 Mar', receita: 4200, custo: 2400 },
      { name: '10 Mar', receita: 5500, custo: 3800 },
      { name: '20 Mar', receita: 7000, custo: 4800 },
      { name: '30 Mar', receita: 9800, custo: 4300 },
    ],
    transactions: [
      { id: 1, client: 'Cliente Real API', service: 'Consultoria', amount: 'R$ 15.000', status: 'Confirmado', date: 'Agora' },
      { id: 2, client: 'Empresa Teste', service: 'Auditoria', amount: 'R$ 5.000', status: 'Pendente', date: 'Hoje' },
    ]
  }
};

// --- MIDDLEWARE DE PROTEÇÃO (VERIFICA O TOKEN) ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN"

  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- ROTAS DE AUTENTICAÇÃO ---

app.post('/v1/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = MOCK_DB.users.find(u => u.email === email && u.password === password);

  if (user) {
    const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '1h' });
    const { password, ...userSafe } = user;
    return res.json({ user: userSafe, token: token });
  }

  return res.status(401).json({ message: 'Email ou senha inválidos' });
});

// --- ROTAS GERAIS ---

app.get('/v1/dashboard', authenticateToken, (req, res) => {
  res.json(MOCK_DB.dashboard);
});

// --- ROTAS DE GESTÃO DE USUÁRIOS (NOVO) ---

// Listar todos os usuários
app.get('/v1/users', authenticateToken, (req, res) => {
  // Retorna apenas dados seguros (sem senha)
  const safeUsers = MOCK_DB.users.map(({ password, ...user }) => user);
  res.json(safeUsers);
});

// Criar novo usuário
app.post('/v1/users', authenticateToken, (req, res) => {
  const { name, email, company, role } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: 'Nome e email são obrigatórios' });
  }

  const newUser = {
    id: Date.now().toString(),
    email,
    password: '123', // Senha padrão inicial
    name,
    company: company || 'Nova Empresa',
    role: role || 'User',
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    status: 'Ativo'
  };

  MOCK_DB.users.push(newUser);

  const { password, ...safeUser } = newUser;
  res.status(201).json(safeUser);
});

// Inicializar Servidor
app.listen(PORT, () => {
  console.log(`🚀 Backend rodando em http://localhost:${PORT}`);
  console.log(`👉 Endpoint Base: http://localhost:${PORT}/v1`);
});
