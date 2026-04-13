/*
 * Checkout — Livrarias Família Cristã
 * Página de checkout com resumo do pedido, formulário e integração FreePay PIX
 */

import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Check, Loader2, Copy, Trash2, Plus, Minus } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/contexts/CartContext";
import axios from "axios";
import { toast } from "sonner";

// ─────────────────────────────────────────────────────────────────────────────
// Tipos
// ─────────────────────────────────────────────────────────────────────────────
interface PixData {
  qrcode?: string;       // URL da imagem do QR Code
  qrcode_text?: string;  // Código copia-e-cola
}

interface FreepayTransactionData {
  id?: string;
  transactionId?: string;
  status?: string;
  amount?: number;
  calculatedAmount?: number;
  pix?: PixData;
  payment?: PixData;
}

interface FreepayResponse {
  data?: FreepayTransactionData;
  // Resposta direta (sem wrapper data)
  id?: string;
  status?: string;
  pix?: PixData;
}

// ─────────────────────────────────────────────────────────────────────────────
// Logger de debug no browser (visível no console do DevTools)
// ─────────────────────────────────────────────────────────────────────────────
const clientLog = {
  info: (msg: string, data?: unknown) => {
    console.log(`[Checkout] [INFO] ${msg}`, data ?? "");
  },
  warn: (msg: string, data?: unknown) => {
    console.warn(`[Checkout] [WARN] ${msg}`, data ?? "");
  },
  error: (msg: string, data?: unknown) => {
    console.error(`[Checkout] [ERROR] ${msg}`, data ?? "");
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Extrai os dados PIX de qualquer estrutura de resposta da FreePay */
function extractPixData(response: FreepayResponse): PixData | null {
  const sources = [
    response?.data?.pix,
    response?.data?.payment,
    response?.pix,
    response?.data,
    response,
  ];

  for (const src of sources) {
    if (!src) continue;
    const s = src as any;
    const qrcode = s.qrcode || s.qr_code || s.QrCode || s.QRCode || null;
    const qrcode_text =
      s.qrcode_text || s.qr_code_text || s.payload || s.Payload || s.emv || s.code || null;

    if (qrcode || qrcode_text) {
      clientLog.info("PIX extraído", { hasQrCode: !!qrcode, hasText: !!qrcode_text });
      return { qrcode, qrcode_text };
    }
  }

  clientLog.warn("Nenhum dado PIX encontrado na resposta", response);
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Componente principal
// ─────────────────────────────────────────────────────────────────────────────
export default function Checkout() {
  const { items, removeItem, updateQuantity, clearCart, total } = useCart();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    cpf: "",
    address: "",
    city: "",
    state: "",
    zip: "",
  });

  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [pixData, setPixData] = useState<PixData | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // ── Tela de confirmação do pedido ──────────────────────────────────────
  if (orderPlaced) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-20 flex items-center justify-center">
          <div className="text-center max-w-md w-full">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: "oklch(0.35 0.12 15 / 0.1)" }}
            >
              <Check className="w-10 h-10" style={{ color: "oklch(0.35 0.12 15)" }} />
            </div>

            <h1
              className="text-3xl font-bold mb-2"
              style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
            >
              Pedido Confirmado!
            </h1>

            <p className="text-sm mb-2" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
              Obrigado pela sua compra. Seu pedido foi gerado com sucesso.
            </p>

            {transactionId && (
              <p className="text-xs mb-6 font-mono" style={{ color: "oklch(0.55 0.02 30)" }}>
                ID da transação: {transactionId}
              </p>
            )}

            {/* QR Code PIX */}
            {pixData && (
              <div
                className="mb-8 p-6 bg-white rounded-xl border shadow-sm"
                style={{ borderColor: "oklch(0.9 0.01 90)" }}
              >
                <p
                  className="text-sm font-bold mb-4"
                  style={{ color: "oklch(0.18 0.08 15)", fontFamily: "'Playfair Display', serif" }}
                >
                  Pague via PIX
                </p>

                {pixData.qrcode && (
                  <div className="mb-4">
                    <img
                      src={pixData.qrcode}
                      alt="QR Code PIX"
                      className="mx-auto w-48 h-48 rounded"
                      onError={(e) => {
                        clientLog.warn("Falha ao carregar imagem do QR Code", { src: pixData.qrcode });
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                )}

                {pixData.qrcode_text && (
                  <>
                    <div
                      className="text-xs break-all p-3 rounded border text-left font-mono mb-3 select-all"
                      style={{ background: "oklch(0.97 0.005 90)", borderColor: "oklch(0.9 0.01 90)" }}
                    >
                      {pixData.qrcode_text}
                    </div>

                    <button
                      onClick={() => {
                        navigator.clipboard
                          .writeText(pixData.qrcode_text!)
                          .then(() => {
                            setCopied(true);
                            toast.success("Código PIX copiado!");
                            clientLog.info("Código PIX copiado pelo usuário");
                            setTimeout(() => setCopied(false), 3000);
                          })
                          .catch((err) => {
                            clientLog.error("Falha ao copiar código PIX", err);
                            toast.error("Não foi possível copiar automaticamente. Selecione e copie manualmente.");
                          });
                      }}
                      className="w-full py-2.5 text-xs font-bold uppercase tracking-wider border rounded flex items-center justify-center gap-2 transition-colors hover:opacity-80"
                      style={{
                        color: copied ? "oklch(0.4 0.15 145)" : "oklch(0.35 0.12 15)",
                        borderColor: "oklch(0.9 0.01 90)",
                        fontFamily: "'Lato', sans-serif",
                      }}
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copied ? "Copiado!" : "Copiar Código PIX"}
                    </button>
                  </>
                )}

                <p
                  className="text-xs mt-4"
                  style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}
                >
                  O QR Code expira em 30 minutos. Após o pagamento, você receberá a confirmação por e-mail.
                </p>
              </div>
            )}

            {/* Sem dados PIX — pagamento processado de outra forma */}
            {!pixData && (
              <div
                className="mb-8 p-4 rounded-xl border"
                style={{ borderColor: "oklch(0.9 0.01 90)", background: "oklch(0.97 0.005 90)" }}
              >
                <p className="text-sm" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
                  Seu pedido foi registrado. Você receberá as instruções de pagamento por e-mail.
                </p>
              </div>
            )}

            <Link href="/catalogo">
              <button className="btn-primary px-8 py-3 rounded-lg text-sm uppercase tracking-wider font-bold">
                Voltar ao Catálogo
              </button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ── Carrinho vazio ─────────────────────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-20 text-center">
          <h1
            className="text-2xl font-bold mb-4"
            style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
          >
            Carrinho Vazio
          </h1>
          <p className="mb-6" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
            Adicione produtos ao carrinho para continuar
          </p>
          <Link href="/catalogo">
            <button className="btn-primary px-6 py-2 rounded-lg text-sm uppercase tracking-wider">
              Voltar ao Catálogo
            </button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  // ── Submissão do formulário ────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    clientLog.info("Iniciando checkout", {
      itemCount: items.length,
      total,
      paymentMethod: "pix",
    });

    try {
      clientLog.info("Enviando requisição para /api/checkout");

      const response = await axios.post<FreepayResponse>("/api/checkout", {
        formData,
        items,
        total,
        paymentMethod: "pix",
      });

      clientLog.info("Resposta recebida do servidor", {
        status: response.status,
        data: response.data,
      });

      const responseData = response.data;

      // Extrair ID da transação
      const txId =
        responseData?.data?.transactionId ||
        responseData?.data?.id ||
        responseData?.id ||
        null;

      setTransactionId(txId);
      clientLog.info("ID da transação", { txId });

      // Extrair dados PIX
      const pix = extractPixData(responseData);
      setPixData(pix);

      if (!pix) {
        clientLog.warn(
          "Transação criada mas sem dados PIX na resposta. Verifique o painel FreePay.",
          responseData
        );
        toast.success("Pedido realizado! Verifique seu e-mail para instruções de pagamento.");
      } else {
        toast.success("Pedido realizado! Escaneie o QR Code para pagar.");
      }

      clearCart();
      setOrderPlaced(true);
    } catch (err: any) {
      clientLog.error("Erro ao processar checkout", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });

      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Erro ao processar pedido. Tente novamente.";

      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // ── Formulário de checkout ─────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Breadcrumb */}
      <div className="border-b" style={{ background: "oklch(0.97 0.005 90)", borderColor: "oklch(0.9 0.01 90)" }}>
        <div className="container py-3">
          <nav className="text-xs flex items-center gap-1" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
            <Link href="/" className="hover:opacity-70">Página inicial</Link>
            <span>›</span>
            <Link href="/catalogo" className="hover:opacity-70">Catálogo</Link>
            <span>›</span>
            <span style={{ color: "oklch(0.18 0.08 15)", fontWeight: 600 }}>Checkout</span>
          </nav>
        </div>
      </div>

      <main className="flex-1 container py-8">
        <h1
          className="text-3xl font-bold mb-2"
          style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
        >
          Checkout
        </h1>
        <div className="gold-divider mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ── Formulário ─────────────────────────────────────────────── */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Informações Pessoais */}
              <div>
                <h2
                  className="text-xl font-bold mb-4"
                  style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
                >
                  Informações Pessoais
                </h2>
                <div className="space-y-3">
                  {[
                    { label: "Nome Completo", name: "name", type: "text", placeholder: "João da Silva" },
                    { label: "E-mail", name: "email", type: "email", placeholder: "joao@exemplo.com" },
                    { label: "Telefone", name: "phone", type: "tel", placeholder: "(11) 99999-9999" },
                    { label: "CPF", name: "cpf", type: "text", placeholder: "000.000.000-00" },
                  ].map(({ label, name, type, placeholder }) => (
                    <div key={name}>
                      <label
                        className="block text-xs font-bold uppercase mb-1"
                        style={{ color: "oklch(0.35 0.01 30)", fontFamily: "'Lato', sans-serif" }}
                      >
                        {label} <span style={{ color: "oklch(0.5 0.2 15)" }}>*</span>
                      </label>
                      <input
                        type={type}
                        name={name}
                        value={formData[name as keyof typeof formData]}
                        onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
                        placeholder={placeholder}
                        required
                        className="w-full px-4 py-2.5 text-sm border rounded-lg outline-none focus:ring-2"
                        style={{ borderColor: "oklch(0.9 0.01 90)", fontFamily: "'Lato', sans-serif" }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Endereço de Entrega */}
              <div>
                <h2
                  className="text-xl font-bold mb-4"
                  style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
                >
                  Endereço de Entrega
                </h2>
                <div className="space-y-3">
                  <div>
                    <label
                      className="block text-xs font-bold uppercase mb-1"
                      style={{ color: "oklch(0.35 0.01 30)", fontFamily: "'Lato', sans-serif" }}
                    >
                      Endereço <span style={{ color: "oklch(0.5 0.2 15)" }}>*</span>
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Rua, número, complemento"
                      required
                      className="w-full px-4 py-2.5 text-sm border rounded-lg outline-none focus:ring-2"
                      style={{ borderColor: "oklch(0.9 0.01 90)", fontFamily: "'Lato', sans-serif" }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Cidade", name: "city", placeholder: "São Paulo" },
                      { label: "Estado", name: "state", placeholder: "SP" },
                    ].map(({ label, name, placeholder }) => (
                      <div key={name}>
                        <label
                          className="block text-xs font-bold uppercase mb-1"
                          style={{ color: "oklch(0.35 0.01 30)", fontFamily: "'Lato', sans-serif" }}
                        >
                          {label} <span style={{ color: "oklch(0.5 0.2 15)" }}>*</span>
                        </label>
                        <input
                          type="text"
                          name={name}
                          value={formData[name as keyof typeof formData]}
                          onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
                          placeholder={placeholder}
                          required
                          className="w-full px-4 py-2.5 text-sm border rounded-lg outline-none focus:ring-2"
                          style={{ borderColor: "oklch(0.9 0.01 90)", fontFamily: "'Lato', sans-serif" }}
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label
                      className="block text-xs font-bold uppercase mb-1"
                      style={{ color: "oklch(0.35 0.01 30)", fontFamily: "'Lato', sans-serif" }}
                    >
                      CEP <span style={{ color: "oklch(0.5 0.2 15)" }}>*</span>
                    </label>
                    <input
                      type="text"
                      name="zip"
                      value={formData.zip}
                      onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                      placeholder="00000-000"
                      required
                      className="w-full px-4 py-2.5 text-sm border rounded-lg outline-none focus:ring-2"
                      style={{ borderColor: "oklch(0.9 0.01 90)", fontFamily: "'Lato', sans-serif" }}
                    />
                  </div>
                </div>
              </div>

              {/* Método de pagamento (apenas PIX por enquanto) */}
              <div>
                <h2
                  className="text-xl font-bold mb-4"
                  style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
                >
                  Pagamento
                </h2>
                <div
                  className="flex items-center gap-3 p-4 rounded-lg border-2"
                  style={{ borderColor: "oklch(0.35 0.12 15)", background: "oklch(0.97 0.005 90)" }}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: "oklch(0.35 0.12 15)" }}
                  >
                    PIX
                  </div>
                  <div>
                    <p className="text-sm font-bold" style={{ color: "oklch(0.18 0.08 15)", fontFamily: "'Lato', sans-serif" }}>
                      PIX — Pagamento instantâneo
                    </p>
                    <p className="text-xs" style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}>
                      QR Code gerado após confirmação do pedido
                    </p>
                  </div>
                </div>
              </div>

              {/* Botões */}
              <div className="flex gap-3">
                <Link href="/catalogo" className="flex-1">
                  <button
                    type="button"
                    className="w-full py-3 rounded-lg text-sm uppercase tracking-wider font-bold border flex items-center justify-center gap-2 transition-colors hover:opacity-80"
                    style={{
                      borderColor: "oklch(0.9 0.01 90)",
                      color: "oklch(0.35 0.12 15)",
                      fontFamily: "'Lato', sans-serif",
                    }}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Continuar Comprando
                  </button>
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 btn-primary py-3 rounded-lg text-sm uppercase tracking-wider font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {loading ? "Processando..." : "Confirmar Pedido"}
                </button>
              </div>
            </form>
          </div>

          {/* ── Resumo do Pedido ──────────────────────────────────────── */}
          <div>
            <div
              className="rounded-xl p-6 sticky top-20"
              style={{ background: "oklch(0.97 0.005 90)", border: "1px solid oklch(0.9 0.01 90)" }}
            >
              <h2
                className="text-lg font-bold mb-4"
                style={{ fontFamily: "'Playfair Display', serif", color: "oklch(0.18 0.08 15)" }}
              >
                Resumo do Pedido
              </h2>

              <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-2 pb-3 border-b"
                    style={{ borderColor: "oklch(0.9 0.01 90)" }}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-12 h-12 object-contain rounded flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-xs font-medium line-clamp-2"
                        style={{ color: "oklch(0.2 0.01 30)", fontFamily: "'Lato', sans-serif" }}
                      >
                        {item.title}
                      </p>
                      <div className="flex items-center justify-between mt-1">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-5 h-5 rounded border flex items-center justify-center hover:opacity-70"
                            style={{ borderColor: "oklch(0.9 0.01 90)" }}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span
                            className="text-xs w-6 text-center"
                            style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-5 h-5 rounded border flex items-center justify-center hover:opacity-70"
                            style={{ borderColor: "oklch(0.9 0.01 90)" }}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span
                          className="text-xs font-bold"
                          style={{ color: "oklch(0.35 0.12 15)", fontFamily: "'Lato', sans-serif" }}
                        >
                          R${" "}
                          {(parseFloat(item.price) * item.quantity).toLocaleString("pt-BR", {
                            minimumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 hover:opacity-70 flex-shrink-0 self-start"
                      style={{ color: "oklch(0.55 0.02 30)" }}
                      title="Remover item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="gold-divider mb-4" />

              <div className="space-y-2 mb-6">
                <div
                  className="flex justify-between text-sm"
                  style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}
                >
                  <span>Subtotal:</span>
                  <span>R$ {total}</span>
                </div>
                <div
                  className="flex justify-between text-sm"
                  style={{ color: "oklch(0.55 0.02 30)", fontFamily: "'Lato', sans-serif" }}
                >
                  <span>Frete:</span>
                  <span className="font-bold" style={{ color: "oklch(0.35 0.12 15)" }}>
                    Grátis
                  </span>
                </div>
                <div
                  className="flex justify-between text-lg font-bold pt-2 border-t"
                  style={{
                    borderColor: "oklch(0.9 0.01 90)",
                    color: "oklch(0.35 0.12 15)",
                    fontFamily: "'Lato', sans-serif",
                  }}
                >
                  <span>Total:</span>
                  <span>R$ {total}</span>
                </div>
              </div>

              <Link href="/catalogo">
                <button
                  type="button"
                  className="w-full py-2 rounded-lg text-xs uppercase tracking-wider font-bold border transition-colors hover:opacity-80"
                  style={{
                    borderColor: "oklch(0.9 0.01 90)",
                    color: "oklch(0.35 0.12 15)",
                    fontFamily: "'Lato', sans-serif",
                  }}
                >
                  + Adicionar Produtos
                </button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
