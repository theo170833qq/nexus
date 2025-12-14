import { User } from '../types';
import { supabase } from '../lib/supabase';

// Atualiza o cache local para refletir mudanças na UI imediatamente
const updateUserStorage = (updatedData: Partial<User>) => {
  const stored = localStorage.getItem('nexus_user_profile');
  if (stored) {
    const current = JSON.parse(stored);
    const updated = { ...current, ...updatedData };
    localStorage.setItem('nexus_user_profile', JSON.stringify(updated));
  }
};

export const fetchUsers = async (): Promise<User[]> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Erro ao buscar usuários:', error);
    return [];
  }

  // Mapeia o formato do banco para o formato da interface
  return data.map((profile: any) => ({
    id: profile.id,
    name: profile.name,
    email: profile.email,
    company: profile.company,
    role: profile.role,
    token: '', 
    status: profile.status,
    avatar: profile.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}`,
    createdAt: profile.created_at
  }));
};

export const updateUserProfile = async (userId: string, data: Partial<User>): Promise<void> => {
  // 1. Atualiza no Supabase
  const { error } = await supabase
    .from('profiles')
    .update({
      name: data.name,
      company: data.company,
      role: data.role,
      // email não atualizamos aqui por segurança/complexidade do Auth
    })
    .eq('id', userId);

  if (error) throw error;

  // 2. Se deu certo, atualiza o storage local para a Sidebar mudar o nome
  updateUserStorage(data);
};

export const createUser = async (userData: Partial<User>): Promise<User> => {
  // Nota: Em um app real de produção, criaríamos via Admin API ou convidando por email.
  // Aqui inserimos direto no profiles para gestão visual.
  const fakeId = crypto.randomUUID(); 

  const { data, error } = await supabase
    .from('profiles')
    .insert([
      {
        id: fakeId,
        name: userData.name,
        email: userData.email,
        company: userData.company,
        role: userData.role || 'User',
        status: 'Ativo',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.name}`
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Erro ao criar usuário:', error);
    throw error;
  }

  return {
    id: data.id,
    name: data.name,
    email: data.email,
    company: data.company,
    role: data.role,
    token: '',
    status: data.status,
    avatar: data.avatar
  };
};

export const deleteUser = async (userId: string): Promise<void> => {
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('id', userId);

  if (error) {
    console.error('Erro ao deletar usuário:', error);
    throw error;
  }
};