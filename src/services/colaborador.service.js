import api from './api';

// Área do colaborador (revenda de contas).
// Consome as rotas /api/colaborador do backend Painelé (PaineleBACK-main).
// As respostas seguem o contrato de src/controllers/colaborador.controller.js:
//   metricas -> { totalClientes, clientesAtivos, valorMensalAtual, valorTotalFaturado }
//   clientes -> [{ id, nome, email, telefone, plano, status,
//                  dataRegistro, proximoVencimento }]
const colaboradorService = {
  async obterMetricas() {
    const { data } = await api.get('/api/colaborador/metricas');
    return data;
  },

  async obterClientes() {
    const { data } = await api.get('/api/colaborador/clientes');
    return Array.isArray(data) ? data : [];
  },

  // Cria uma conta de usuário (cliente) vinculada ao colaborador logado.
  async criarCliente(payload) {
    const { data } = await api.post('/api/colaborador/clientes', payload);
    return data;
  },
};

export default colaboradorService;
