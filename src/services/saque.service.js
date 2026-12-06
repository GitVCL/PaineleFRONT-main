import api from './api';

// Financeiro do colaborador (saques/comissões).
// Consome as rotas /api/saque do backend Painelé (PaineleBACK-main).
// As respostas seguem o contrato de src/controllers/saque.controller.js:
//   obterDadosPaginaSaque -> {
//     saldo: { disponivel, bloqueado, valorMinimo },
//     resumoSaques: { totalSacado, totalPendente, quantidadeSaques },
//     saquesRecentes: [{ id, valor, status, criadoEm }],
//     estatisticasClientes: { total, pagos, gratuitos }
//   }
const saqueService = {
  async obterPaginaSaque() {
    const { data } = await api.get('/api/saque/pagina');
    return data;
  },

  async solicitarSaque({ valor, chavePix, observacoes }) {
    const { data } = await api.post('/api/saque/solicitar', {
      valor,
      chavePix,
      observacoes,
    });
    return data;
  },

  async cancelarSaque(saqueId) {
    const { data } = await api.delete(`/api/saque/${saqueId}`);
    return data;
  },
};

export default saqueService;
