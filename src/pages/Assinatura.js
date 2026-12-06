import { useEffect, useMemo, useState } from "react";
import { Crown, Check, CreditCard, QrCode, Loader2, ShieldCheck, AlertTriangle, Copy, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import { Footer } from "../components/Layout/Footer";
import { Navbar } from "../components/Layout/Navbar";
import { MobileHeader } from "../components/Layout/MobileHeader";
import PageShell from "../components/Layout/PageShell";
import HomeButton from "../components/HomeButton";

const formatarPreco = (valor) => {
  const numero = Number(valor);
  if (Number.isNaN(numero)) return "-";
  return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
};

const formatarData = (valor) => {
  if (!valor) return null;
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return null;
  return data.toLocaleDateString("pt-BR");
};

export const Assinatura = () => {
  const [carregando, setCarregando] = useState(true);
  const [planos, setPlanos] = useState([]);
  const [status, setStatus] = useState(null);
  const [gateways, setGateways] = useState([]);

  const [planoSelecionado, setPlanoSelecionado] = useState(null);
  const [provider, setProvider] = useState("stripe");
  const [documento, setDocumento] = useState("");
  const [processando, setProcessando] = useState(false);
  const [checkout, setCheckout] = useState(null);

  const situacao = status?.situacao || "ATIVA";
  const bloqueada = situacao !== "ATIVA";

  const gatewayAtual = useMemo(
    () => gateways.find((g) => g.provider === provider),
    [gateways, provider]
  );

  const carregarTudo = async () => {
    try {
      const [resPlanos, resStatus, resGateways] = await Promise.all([
        api.get("/api/assinaturas/planos"),
        api.get("/api/assinaturas/status"),
        api.get("/api/assinaturas/gateways"),
      ]);
      setPlanos(resPlanos.data?.planos || []);
      setStatus(resStatus.data?.assinatura || null);
      setGateways(resGateways.data?.gateways || []);
    } catch (error) {
      const mensagem = error.response?.data?.message || "Não foi possível carregar os dados da assinatura.";
      toast.error(mensagem);
    } finally {
      setCarregando(false);
    }
  };

  const carregarStatus = async () => {
    try {
      const res = await api.get("/api/assinaturas/status");
      setStatus(res.data?.assinatura || null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Não foi possível atualizar o status.");
    }
  };

  useEffect(() => {
    carregarTudo();
  }, []);

  const abrirCheckout = (plano) => {
    setCheckout(null);
    setPlanoSelecionado(plano.id);
  };

  const confirmarCheckout = async () => {
    if (!planoSelecionado) return;
    setProcessando(true);
    try {
      const payload = { planoId: planoSelecionado, provider };
      if (provider === "woovi" && documento) {
        payload.documento = documento;
      }
      const res = await api.post("/api/assinaturas/checkout", payload);
      setCheckout(res.data?.checkout || null);
      toast.success("Cobrança gerada! Conclua o pagamento para liberar o plano.");
    } catch (error) {
      const mensagem = error.response?.data?.message || "Não foi possível gerar o checkout.";
      toast.error(mensagem);
    } finally {
      setProcessando(false);
    }
  };

  const cancelar = async () => {
    if (!window.confirm("Tem certeza que deseja cancelar sua assinatura?")) return;
    try {
      await api.post("/api/assinaturas/cancelar");
      toast.success("Assinatura cancelada.");
      setCheckout(null);
      setPlanoSelecionado(null);
      await carregarTudo();
    } catch (error) {
      toast.error(error.response?.data?.message || "Não foi possível cancelar a assinatura.");
    }
  };

  const copiarCodigo = () => {
    if (!checkout?.brCode) return;
    navigator.clipboard.writeText(checkout.brCode);
    toast.success("Código copiado!");
  };

  const rotuloSituacao = {
    ATIVA: "Ativa",
    EXPIRADA: "Expirada",
    BLOQUEADA: "Bloqueada",
  };

  return (
    <>
      <HomeButton />
      <MobileHeader />
      <Navbar />
      <PageShell>
        <div className="bg-[#0f0b2e] text-white p-3 sm:p-6 min-h-screen">
          <div className="max-w-5xl mx-auto space-y-6">
            <header className="flex flex-col gap-1">
              <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
                <Crown className="text-purple-300" /> Assinatura
              </h1>
              <p className="text-sm text-gray-300">
                Gerencie seu plano do Painelé e mantenha o acesso completo ao sistema.
              </p>
            </header>

            {bloqueada && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-500/10 p-4">
                <AlertTriangle className="text-amber-300 shrink-0" />
                <div>
                  <p className="font-semibold text-amber-200">
                    Sua assinatura está {rotuloSituacao[situacao]?.toLowerCase() || "indisponível"}.
                  </p>
                  <p className="text-sm text-amber-100/90">
                    Escolha um plano abaixo para renovar e desbloquear novamente o Painelé.
                  </p>
                </div>
              </div>
            )}

            {!carregando && status && !bloqueada && (
              <section className="rounded-xl border border-white/10 bg-white/5 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="text-emerald-300" />
                    <div>
                      <p className="font-semibold">
                        Plano atual: {status.planoNome || "Cortesia"}
                      </p>
                      <p className="text-sm text-gray-300">
                        {status.expiraEm
                          ? `Válido até ${formatarData(status.expiraEm)}`
                          : "Sem data de expiração"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {status.precoMensal != null && (
                      <span className="text-lg font-semibold text-purple-200">
                        {formatarPreco(status.precoMensal)}/mês
                      </span>
                    )}
                    {status.assinaturaId && (
                      <button
                        type="button"
                        onClick={cancelar}
                        className="rounded-lg border border-red-400/40 px-3 py-2 text-sm text-red-200 hover:bg-red-500/10 transition"
                      >
                        Cancelar assinatura
                      </button>
                    )}
                  </div>
                </div>
              </section>
            )}

            {carregando ? (
              <div className="flex items-center justify-center py-16 text-gray-300">
                <Loader2 className="animate-spin mr-2" /> Carregando planos...
              </div>
            ) : (
              <section className="grid gap-4 md:grid-cols-2">
                {planos.map((plano) => {
                  const selecionado = planoSelecionado === plano.id;
                  return (
                    <article
                      key={plano.id}
                      className={`rounded-2xl border p-5 sm:p-6 transition ${
                        selecionado
                          ? "border-purple-400 bg-purple-500/10"
                          : "border-white/10 bg-white/5 hover:border-purple-400/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">{plano.nome}</h2>
                        {plano.temFuncionarios && (
                          <span className="rounded-full bg-purple-500/20 px-3 py-1 text-xs font-medium text-purple-200">
                            Recomendado
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-3xl font-extrabold text-purple-200">
                        {formatarPreco(plano.preco)}
                        <span className="text-base font-medium text-gray-300">/mês</span>
                      </p>
                      <ul className="mt-4 space-y-2">
                        {(plano.recursos || []).map((recurso) => (
                          <li key={recurso} className="flex items-start gap-2 text-sm text-gray-200">
                            <Check size={16} className="mt-0.5 text-emerald-300 shrink-0" />
                            <span>{recurso}</span>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() => abrirCheckout(plano)}
                        className={`mt-6 w-full rounded-lg px-4 py-3 font-semibold transition ${
                          selecionado
                            ? "bg-purple-500 text-white"
                            : "bg-gradient-to-r from-purple-600 to-purple-400 text-white hover:from-purple-700 hover:to-purple-500"
                        }`}
                      >
                        {bloqueada ? "Renovar com este plano" : `Assinar ${plano.id}`}
                      </button>
                    </article>
                  );
                })}
              </section>
            )}

            {planoSelecionado && (
              <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6 space-y-4">
                <h3 className="text-lg font-semibold">Escolha a forma de pagamento</h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  {gateways.map((g) => {
                    const ativo = provider === g.provider;
                    const bloqueado = !g.configurado;
                    return (
                      <button
                        key={g.provider}
                        type="button"
                        disabled={bloqueado}
                        onClick={() => {
                          setProvider(g.provider);
                          setCheckout(null);
                        }}
                        className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                          ativo
                            ? "border-purple-400 bg-purple-500/10"
                            : "border-white/10 bg-white/5 hover:border-purple-400/40"
                        } ${bloqueado ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        {g.provider === "stripe" ? (
                          <CreditCard className="text-purple-200" />
                        ) : (
                          <QrCode className="text-purple-200" />
                        )}
                        <div>
                          <p className="font-medium">
                            {g.provider === "stripe" ? "Cartão (Stripe)" : "Pix (Woovi)"}
                          </p>
                          <p className="text-xs text-gray-300">
                            {g.configurado ? "Disponível" : "Aguardando configuração do gateway"}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {provider === "woovi" && (
                  <div>
                    <label className="mb-1 block text-sm text-gray-200" htmlFor="documento">
                      CPF/CNPJ do responsável
                    </label>
                    <input
                      id="documento"
                      type="text"
                      inputMode="numeric"
                      value={documento}
                      onChange={(e) => setDocumento(e.target.value)}
                      placeholder="Somente números"
                      className="w-full max-w-sm rounded-lg border border-white/10 bg-[#1f1b4d] px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={confirmarCheckout}
                  disabled={processando || (gatewayAtual && !gatewayAtual.configurado)}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-purple-400 px-5 py-3 font-semibold text-white transition hover:from-purple-700 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {processando && <Loader2 className="animate-spin" size={18} />}
                  Gerar cobrança
                </button>

                {checkout && (
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/5 p-4 space-y-3">
                    <p className="font-semibold text-emerald-200">
                      Cobrança gerada. Conclua o pagamento para liberar o plano.
                    </p>

                    {checkout.qrCodeImageUrl && (
                      <img
                        src={checkout.qrCodeImageUrl}
                        alt="QR Code para pagamento Pix"
                        className="h-48 w-48 rounded-lg bg-white p-2"
                      />
                    )}

                    {checkout.brCode && (
                      <div className="space-y-2">
                        <p className="text-sm text-gray-200">Pix Copia e Cola:</p>
                        <div className="flex items-center gap-2">
                          <code className="flex-1 break-all rounded-lg bg-black/30 p-3 text-xs">
                            {checkout.brCode}
                          </code>
                          <button
                            type="button"
                            onClick={copiarCodigo}
                            className="rounded-lg border border-white/10 p-2 hover:bg-white/10"
                            aria-label="Copiar código Pix"
                          >
                            <Copy size={18} />
                          </button>
                        </div>
                      </div>
                    )}

                    {checkout.paymentLinkUrl && (
                      <a
                        href={checkout.paymentLinkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-sm text-purple-300 underline"
                      >
                        Abrir link de pagamento
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={carregarStatus}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/10"
                    >
                      <RefreshCw size={16} /> Já paguei / atualizar status
                    </button>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
        <Footer />
      </PageShell>
    </>
  );
};

export default Assinatura;
