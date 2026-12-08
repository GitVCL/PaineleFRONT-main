import axios from 'axios';
import { API_BASE_URL } from '../utils/apiBaseUrl';

// Instância do axios configurada.
// A autenticação é feita por cookie HttpOnly (padrão DVON): o token nunca passa
// pelo JavaScript. `withCredentials` garante o envio/recebimento do cookie.
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Senha provisória (padrão DVON): o backend responde 403 com
    // `code: 'password_change_required'` em toda rota de negócio até a troca.
    // Encaminha para a tela de troca de senha.
    if (error.response?.data?.code === 'password_change_required') {
      if (window.location.pathname !== '/trocarsenha') {
        window.location.href = '/trocarsenha';
      }
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      // A requisição de login retorna 401 quando a senha está errada. Nesse
      // caso o formulário deve apenas exibir o erro, sem redirecionar.
      const isLoginRequest = url.includes('/api/auth/login');
      // Verificar se é uma rota administrativa
      const isAdminRoute = url.includes('/api/admin/');

      if (!isAdminRoute && !isLoginRequest) {
        // Sessão expirada ou inválida para rotas normais
        localStorage.removeItem('usuario');
        window.location.href = '/';
      }
      // Para rotas admin, deixar o AdminProtectedRoute lidar com o erro
    }
    return Promise.reject(error);
  }
);

export default api;
export { API_BASE_URL };
