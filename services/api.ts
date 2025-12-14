import { API_BASE_URL, AUTH_TOKEN_KEY } from '../config';

/**
 * Cliente HTTP padronizado para a aplicação.
 * Adiciona automaticamente cabeçalhos de autenticação e trata erros comuns.
 */
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  /**
   * Pega o token de autenticação salvo no navegador (se houver)
   */
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Método genérico para requisições GET
   */
  async get<T>(endpoint: string): Promise<T> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw await this.handleError(response);
      }

      return await response.json();
    } catch (error) {
      console.error(`Erro na requisição GET ${endpoint}:`, error);
      throw error;
    }
  }

  /**
   * Método genérico para requisições POST (Criar)
   */
  async post<T>(endpoint: string, body: any): Promise<T> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw await this.handleError(response);
      }

      return await response.json();
    } catch (error) {
      console.error(`Erro na requisição POST ${endpoint}:`, error);
      throw error;
    }
  }

  /**
   * Método genérico para requisições PUT (Atualizar)
   */
  async put<T>(endpoint: string, body: any): Promise<T> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw await this.handleError(response);
      }

      return await response.json();
    } catch (error) {
      console.error(`Erro na requisição PUT ${endpoint}:`, error);
      throw error;
    }
  }

  /**
   * Método genérico para requisições DELETE (Remover)
   */
  async delete<T>(endpoint: string): Promise<T | void> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw await this.handleError(response);
      }

      // Algumas APIs retornam 204 No Content (sem corpo)
      if (response.status === 204) return;

      return await response.json();
    } catch (error) {
      console.error(`Erro na requisição DELETE ${endpoint}:`, error);
      throw error;
    }
  }

  /**
   * Tratamento centralizado de erros da API
   */
  private async handleError(response: Response): Promise<Error> {
    if (response.status === 401) {
      // Token expirou ou usuário não autorizado
      // Limpa o storage para forçar um novo login limpo
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem('nexus_user');
      window.location.reload(); 
      return new Error('Sessão expirada. Por favor, faça login novamente.');
    }
    
    try {
      const text = await response.text();
      const json = JSON.parse(text);
      return new Error(json.message || `Erro ${response.status}`);
    } catch {
      return new Error(`Erro de conexão (${response.status})`);
    }
  }
}

export const api = new ApiClient(API_BASE_URL);
