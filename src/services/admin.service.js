import api from './api';

// Painel do administrador (tipo = "ADMIN").
// Consome as rotas /api/admin do backend Painelé (PaineleBACK-main).
//   colaboradores -> { colaboradores: [{ id, nome, email, telefone, empresa,
//                     tipo, criadoEm, _count: { clientesIndicados } }] }
//   usuarios      -> { usuarios: [{ ..., assinatura, planoExpiraEm, colaborador }] }
//   renovacoes    -> { renovacoes: [{ id, plano, valor, status, chavePix,
//                     usuario, criadoEm, ... }] }
const adminService = {
  async obterResumo() {
    const { data } = await api.get('/api/admin/resumo');
    return data?.resumo || {};
  },

  async listarColaboradores() {
    const { data } = await api.get('/api/admin/colaboradores');
    return Array.isArray(data?.colaboradores) ? data.colaboradores : [];
  },

  async criarColaborador(payload) {
    const { data } = await api.post('/api/admin/colaboradores', payload);
    return data;
  },

  async listarUsuarios() {
    const { data } = await api.get('/api/admin/usuarios');
    return Array.isArray(data?.usuarios) ? data.usuarios : [];
  },

  async listarRenovacoes(status) {
    const { data } = await api.get('/api/admin/renovacoes', {
      params: status ? { status } : undefined,
    });
    return Array.isArray(data?.renovacoes) ? data.renovacoes : [];
  },

  async listarSaques(status) {
    const { data } = await api.get('/api/admin/saques', {
      params: status ? { status } : undefined,
    });
    return Array.isArray(data?.saques) ? data.saques : [];
  },

  async aprovarRenovacao(id) {
    const { data } = await api.post(`/api/admin/renovacoes/${id}/aprovar`);
    return data;
  },

  async rejeitarRenovacao(id, motivo) {
    const { data } = await api.post(`/api/admin/renovacoes/${id}/rejeitar`, { motivo });
    return data;
  },
};

export default adminService;
