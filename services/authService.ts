import { User } from '../types';
import { supabase } from '../lib/supabase';

// Chave para cache local de usuário
const USER_STORAGE_KEY = 'nexus_user_profile';

export const login = async (email: string, password: string): Promise<User> => {
  // 1. Login no Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) {
    if (authError.message.includes('Email not confirmed')) {
      throw new Error('Por favor, confirme seu email antes de entrar.');
    }
    throw new Error('Email ou senha inválidos.');
  }

  if (!authData.user) throw new Error('Usuário não encontrado.');

  // 2. Busca perfil
  let { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authData.user.id)
    .single();

  // Fallback: Se logou mas não tem perfil, cria um na hora
  if (!profileData) {
    const newProfile = {
      id: authData.user.id,
      email: email,
      name: email.split('@')[0],
      company: 'Minha Empresa',
      role: 'Admin',
      status: 'Ativo',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
    };
    // Upsert para garantir
    const { data } = await supabase.from('profiles').upsert([newProfile]).select().single();
    profileData = data || newProfile;
  }

  const user: User = {
    id: authData.user.id,
    name: profileData.name,
    email: profileData.email,
    company: profileData.company,
    role: profileData.role,
    token: authData.session?.access_token || '',
    avatar: profileData.avatar,
    status: profileData.status
  };

  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  return user;
};

export const register = async (name: string, email: string, password: string): Promise<User | null> => {
  
  // O window.location.origin pega automaticamente http://localhost:xxxx ou sua url de produção
  const redirectUrl = typeof window !== 'undefined' ? window.location.origin : undefined;

  // 1. Cria usuário no Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name }, // Metadados extras
      emailRedirectTo: redirectUrl // CRÍTICO: Necessário para o link de email funcionar
    }
  });

  if (authError) {
    if (authError.message.includes('already registered')) {
      throw new Error('Este email já está cadastrado. Tente fazer login.');
    }
    // Tratamento para limite de taxa (muitos emails enviados)
    if (authError.status === 429) {
      throw new Error('Muitas tentativas. Aguarde alguns minutos ou contate o suporte.');
    }
    throw new Error(authError.message);
  }

  if (!authData.user) throw new Error('Erro ao criar usuário.');

  // CHECKPOINT: Se o Supabase exigir confirmação de email, a sessão virá nula.
  // Nesse caso, não podemos logar nem criar o perfil (se tiver RLS).
  // Retornamos NULL para avisar a UI que o email foi enviado.
  if (authData.user && !authData.session) {
    return null;
  }

  // 2. Se temos sessão (email confirm off), cria o perfil na tabela 'profiles'
  const newProfile = {
    id: authData.user.id,
    name: name,
    email: email,
    company: 'Nexus Corp', // Padrão
    role: 'Admin',
    status: 'Ativo',
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
  };

  const { error: profileError } = await supabase
    .from('profiles')
    .upsert([newProfile]); // Upsert é mais seguro contra race conditions

  if (profileError) {
    console.error("Erro ao criar perfil:", profileError);
    // Não paramos aqui pois o Auth foi criado
  }

  // 3. Inserir dados de exemplo apenas se for nova conta criada com sucesso imediato
  if (authData.session) {
    const sampleTransactions = [
      { client: 'Tech Solutions', service: 'Consultoria AI', amount: 'R$ 12.500', status: 'Confirmado', date: 'Hoje' },
      { client: 'Grupo Varejo', service: 'Análise de Mercado', amount: 'R$ 4.200', status: 'Pendente', date: 'Ontem' },
      { client: 'Startup X', service: 'Marketing Digital', amount: 'R$ 8.900', status: 'Processando', date: '12 Mar' }
    ];
    // Ignoramos erro aqui para não travar o fluxo principal
    const { error: transError } = await supabase.from('transactions').insert(sampleTransactions);
    if (transError) console.log('Erro ao criar dados exemplo', transError);
  }

  // Auto-login após registro bem sucedido
  return login(email, password);
};

export const logout = async () => {
  await supabase.auth.signOut();
  localStorage.removeItem(USER_STORAGE_KEY);
  window.location.reload();
};

export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem(USER_STORAGE_KEY);
  if (userStr) return JSON.parse(userStr);
  return null;
};

export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem(USER_STORAGE_KEY);
};