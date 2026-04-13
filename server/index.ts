/**
 * server/index.ts
 * Servidor Express — Livraria Família Cristã
 * Integração com FreePay Brasil + logs completos para Railway
 */

import express, { Request, Response, NextFunction } from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import axios, { AxiosError } from "axios";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─────────────────────────────────────────────────────────────────────────────
// Logger utilitário com timestamp ISO e nível de severidade
// ─────────────────────────────────────────────────────────────────────────────
const log = {
  info: (tag: string, msg: string, data?: unknown) => {
    const ts = new Date().toISOString();
    console.log(`[${ts}] [INFO]  [${tag}] ${msg}`, data !== undefined ? JSON.stringify(data, null, 2) : "");
  },
  warn: (tag: string, msg: string, data?: unknown) => {
    const ts = new Date().toISOString();
    console.warn(`[${ts}] [WARN]  [${tag}] ${msg}`, data !== undefined ? JSON.stringify(data, null, 2) : "");
  },
  error: (tag: string, msg: string, data?: unknown) => {
    const ts = new Date().toISOString();
    console.error(`[${ts}] [ERROR] [${tag}] ${msg}`, data !== undefined ? JSON.stringify(data, null, 2) : "");
  },
  debug: (tag: string, msg: string, data?: unknown) => {
    if (process.env.NODE_ENV !== "production") {
      const ts = new Date().toISOString();
      console.log(`[${ts}] [DEBUG] [${tag}] ${msg}`, data !== undefined ? JSON.stringify(data, null, 2) : "");
    }
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Helpers de conversão de valores monetários
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Converte qualquer representação monetária para centavos inteiros.
 *
 * Formatos suportados:
 * - Decimal americano: "59.90", "1200.50"  → ponto como decimal
 * - Decimal brasileiro: "59,90", "1.200,50" → vírgula como decimal
 * - Inteiro (já em centavos): 5990, 12050
 * - Float: 59.9, 120.5
 */
function parseMoneyToCents(value: unknown): number | null {
  if (value == null) return null;

  if (typeof value === "number") {
    // Float → assume reais (ex: 59.9 → 5990 centavos)
    return Number.isInteger(value) ? value : Math.round(value * 100);
  }

  if (typeof value === "string") {
    // Remove símbolo de moeda e espaços não-separadores
    const s = value.replace(/R\$\s*/g, "").trim();

    // Formato brasileiro com separador de milhar: "1.200,50" ou "1.200"
    // Detectado quando há vírgula OU quando há ponto seguido de 3 dígitos
    const hasBrDecimal = s.includes(",");
    const hasThousandDot = /\.\d{3}/.test(s) && !s.includes(",");

    let normalized: string;
    if (hasBrDecimal) {
      // Formato: "1.200,50" → remover pontos de milhar, trocar vírgula por ponto
      normalized = s.replace(/\./g, "").replace(",", ".");
    } else if (hasThousandDot) {
      // Formato: "1.200" (sem decimal) → remover ponto de milhar
      normalized = s.replace(/\./g, "");
    } else {
      // Formato americano: "59.90", "120.5" → usar diretamente
      normalized = s;
    }

    const parsed = Number(normalized);
    if (!Number.isNaN(parsed) && parsed > 0) {
      return Math.round(parsed * 100);
    }
  }

  return null;
}

/**
 * Formata centavos para exibição em Reais (ex: 12050 → "R$ 120,50")
 */
function formatCentsToReal(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Validação de variáveis de ambiente obrigatórias
// ─────────────────────────────────────────────────────────────────────────────
function validateEnv(): { valid: boolean; missing: string[] } {
  const required = ["FREEPAY_PUBLIC_KEY", "FREEPAY_SECRET_KEY"];
  const missing = required.filter((k) => !process.env[k]);
  return { valid: missing.length === 0, missing };
}

// ─────────────────────────────────────────────────────────────────────────────
// Inicialização do servidor
// ─────────────────────────────────────────────────────────────────────────────
async function startServer() {
  const app = express();
  const server = createServer(app);

  // ── Middlewares globais ──────────────────────────────────────────────────
  app.use(express.json({ limit: "5mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Middleware de log de todas as requisições recebidas
  app.use((req: Request, _res: Response, next: NextFunction) => {
    log.info("HTTP", `${req.method} ${req.path}`, {
      ip: req.ip,
      userAgent: req.get("user-agent"),
      contentType: req.get("content-type"),
    });
    next();
  });

  // ── Caminhos de arquivos estáticos ───────────────────────────────────────
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  log.info("SERVER", `Modo: ${process.env.NODE_ENV || "development"}`);
  log.info("SERVER", `Arquivos estáticos: ${staticPath}`);

  // ── Validação das credenciais FreePay na inicialização ───────────────────
  const envCheck = validateEnv();
  if (!envCheck.valid) {
    log.warn(
      "ENV",
      `Variáveis de ambiente ausentes: ${envCheck.missing.join(", ")}. ` +
        "As rotas de pagamento retornarão erro 503 até que sejam configuradas."
    );
  } else {
    log.info("ENV", "Credenciais FreePay detectadas com sucesso.");
  }

  // ── Health check ─────────────────────────────────────────────────────────
  app.get("/api/health", (_req: Request, res: Response) => {
    const envStatus = validateEnv();
    const status = {
      ok: true,
      timestamp: new Date().toISOString(),
      env: process.env.NODE_ENV || "development",
      freepay: {
        configured: envStatus.valid,
        missing: envStatus.missing,
      },
    };
    log.info("HEALTH", "Health check solicitado", status);
    res.json(status);
  });

  // ─────────────────────────────────────────────────────────────────────────
  // POST /api/checkout
  // Cria uma transação PIX na FreePay Brasil
  // Documentação: https://freepaybrasil.readme.io/reference/createpaymenttransaction
  // ─────────────────────────────────────────────────────────────────────────
  app.post("/api/checkout", async (req: Request, res: Response) => {
    const TAG = "CHECKOUT";
    log.info(TAG, "Nova requisição de checkout recebida");

    // Verificar credenciais
    const envStatus = validateEnv();
    if (!envStatus.valid) {
      log.error(TAG, "Credenciais FreePay não configuradas", { missing: envStatus.missing });
      return res.status(503).json({
        success: false,
        error: "Serviço de pagamento não configurado. Configure FREEPAY_PUBLIC_KEY e FREEPAY_SECRET_KEY.",
        missing_env: envStatus.missing,
      });
    }

    const { formData, items, total, paymentMethod } = req.body;

    // ── Validação do corpo da requisição ────────────────────────────────
    if (!formData || !items || !total) {
      log.error(TAG, "Corpo da requisição inválido — campos obrigatórios ausentes", {
        hasFormData: !!formData,
        hasItems: !!items,
        hasTotal: !!total,
      });
      return res.status(400).json({
        success: false,
        error: "Dados incompletos. Informe formData, items e total.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      log.error(TAG, "Lista de itens inválida ou vazia");
      return res.status(400).json({
        success: false,
        error: "O carrinho está vazio.",
      });
    }

    log.debug(TAG, "Dados do formulário recebidos", {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      cpf: formData.cpf ? `***${formData.cpf.slice(-4)}` : "não informado",
      city: formData.city,
      state: formData.state,
    });

    log.debug(TAG, "Itens do carrinho", items.map((i: any) => ({
      id: i.id,
      title: i.title,
      price: i.price,
      quantity: i.quantity,
    })));

    // ── Conversão do total para centavos ────────────────────────────────
    // O total vem formatado em pt-BR (ex: "1.250,90") do CartContext
    const amountCents = parseMoneyToCents(total);

    if (!amountCents || amountCents <= 0) {
      log.error(TAG, "Valor total inválido", { total, amountCents });
      return res.status(400).json({
        success: false,
        error: `Valor total inválido: "${total}". Esperado formato monetário (ex: "120,50").`,
      });
    }

    log.info(TAG, `Total convertido: ${total} → ${amountCents} centavos (${formatCentsToReal(amountCents)})`);

    // ── Normalização do telefone (formato E.164: +5511999999999) ────────
    const rawPhone = (formData.phone || "").replace(/\D/g, "");
    const normalizedPhone = rawPhone.startsWith("55")
      ? `+${rawPhone}`
      : rawPhone.length >= 10
      ? `+55${rawPhone}`
      : rawPhone;

    log.debug(TAG, `Telefone normalizado: ${formData.phone} → ${normalizedPhone}`);

    // ── Normalização do CPF ─────────────────────────────────────────────
    const rawCpf = (formData.cpf || "").replace(/\D/g, "");
    const docType = rawCpf.length === 14 ? "cnpj" : "cpf";

    log.debug(TAG, `Documento: tipo=${docType}, dígitos=${rawCpf.length}`);

    // ── Normalização dos itens ──────────────────────────────────────────
    const normalizedItems = items.map((item: any) => {
      // Preço do item vem como string decimal pura (ex: "59.90") do products.ts
      const unitPriceCents = parseMoneyToCents(item.price);
      const quantity = Math.max(1, parseInt(String(item.quantity), 10) || 1);

      log.debug(TAG, `Item normalizado: "${item.title}"`, {
        priceRaw: item.price,
        unitPriceCents,
        quantity,
        subtotalCents: (unitPriceCents || 0) * quantity,
      });

      return {
        name: String(item.title).substring(0, 100), // FreePay limita o nome
        quantity,
        unit_price: unitPriceCents || 0,
        description: String(item.title).substring(0, 200),
        metadata: {
          product_id: String(item.id),
          handle: item.handle || "",
        },
      };
    });

    // Verificar consistência: soma dos itens deve bater com o total
    const itemsSum = normalizedItems.reduce(
      (sum: number, it: any) => sum + it.unit_price * it.quantity,
      0
    );

    if (Math.abs(itemsSum - amountCents) > 1) {
      log.warn(TAG, "Discrepância entre soma dos itens e total declarado", {
        itemsSum,
        amountCents,
        diff: Math.abs(itemsSum - amountCents),
      });
      // Usar a soma dos itens como valor mais confiável
    }

    const finalAmount = itemsSum > 0 ? itemsSum : amountCents;
    log.info(TAG, `Valor final da transação: ${formatCentsToReal(finalAmount)} (${finalAmount} centavos)`);

    // ── Construção do payload FreePay ───────────────────────────────────
    // Ref: https://freepaybrasil.readme.io/reference/createpaymenttransaction
    const freepayPayload: Record<string, unknown> = {
      amount: finalAmount,
      payment_method: paymentMethod || "pix",
      postback_url:
        process.env.FREEPAY_POSTBACK_URL ||
        process.env.WEBHOOK_URL ||
        `${req.protocol}://${req.get("host")}/api/webhook/freepay`,
      customer: {
        name: formData.name,
        email: formData.email,
        phone: normalizedPhone,
        document: {
          type: docType,
          number: rawCpf || "00000000000",
        },
      },
      items: normalizedItems,
      metadata: {
        order_source: "livraria-familia-crista",
        customer_city: formData.city || "",
        customer_state: formData.state || "",
        customer_zip: formData.zip || "",
        customer_address: formData.address || "",
      },
    };

    log.info(TAG, "Payload FreePay construído", {
      ...freepayPayload,
      customer: {
        ...(freepayPayload.customer as object),
        document: { type: docType, number: "***REDACTED***" },
      },
    });

    // ── Autenticação Basic Auth ─────────────────────────────────────────
    const FREEPAY_PUBLIC_KEY = process.env.FREEPAY_PUBLIC_KEY!;
    const FREEPAY_SECRET_KEY = process.env.FREEPAY_SECRET_KEY!;
    const authToken = Buffer.from(`${FREEPAY_PUBLIC_KEY}:${FREEPAY_SECRET_KEY}`).toString("base64");

    const FREEPAY_API_URL = "https://api.freepaybrasil.com/v1/payment-transaction/create";
    log.info(TAG, `Enviando requisição para FreePay: POST ${FREEPAY_API_URL}`);

    try {
      const startTime = Date.now();

      const response = await axios.post(FREEPAY_API_URL, freepayPayload, {
        headers: {
          Authorization: `Basic ${authToken}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        timeout: 30000, // 30 segundos
      });

      const elapsed = Date.now() - startTime;
      log.info(TAG, `Resposta FreePay recebida em ${elapsed}ms`, {
        status: response.status,
        statusText: response.statusText,
      });
      log.debug(TAG, "Corpo da resposta FreePay", response.data);

      // ── Normalização da resposta para o frontend ──────────────────────
      const data = response.data;
      const normalized: Record<string, unknown> = { ...data };

      // Garantir campos esperados pelo frontend (Checkout.tsx)
      if (data?.data) {
        const d = data.data;

        // transactionId
        if (!d.transactionId && d.id) d.transactionId = d.id;
        if (!d.transactionId && d.Id) d.transactionId = d.Id;

        // calculatedAmount em centavos
        if (!d.calculatedAmount) {
          d.calculatedAmount = d.amount || d.Amount || finalAmount;
        }

        // Estrutura PIX: qrcode e qrcode_text para exibição no frontend
        const pixSources = [d.pix, d.payment, d.Pix, d.Payment, d];
        for (const src of pixSources) {
          if (!src) continue;
          if (!d.pix) d.pix = {};
          if (!d.pix.qrcode && (src.qr_code || src.qrcode || src.QrCode || src.QRCode)) {
            d.pix.qrcode = src.qr_code || src.qrcode || src.QrCode || src.QRCode;
          }
          if (!d.pix.qrcode_text && (src.qr_code_text || src.qrcode_text || src.payload || src.Payload || src.emv)) {
            d.pix.qrcode_text = src.qr_code_text || src.qrcode_text || src.payload || src.Payload || src.emv;
          }
          if (d.pix.qrcode && d.pix.qrcode_text) break;
        }

        normalized.data = d;
        log.info(TAG, "Transação criada com sucesso", {
          transactionId: d.transactionId || d.id || d.Id,
          status: d.status || d.Status,
          amount: formatCentsToReal(finalAmount),
          hasPixQrCode: !!(d.pix?.qrcode),
          hasPixText: !!(d.pix?.qrcode_text),
        });
      } else {
        // Resposta sem wrapper data — tentar extrair PIX diretamente
        log.warn(TAG, "Resposta FreePay sem wrapper 'data'. Tentando normalização direta.", data);

        const pixQrCode =
          data?.pix?.qr_code ||
          data?.pix?.qrcode ||
          data?.qr_code ||
          data?.qrcode ||
          data?.QrCode ||
          null;

        const pixText =
          data?.pix?.qr_code_text ||
          data?.pix?.qrcode_text ||
          data?.pix?.payload ||
          data?.qr_code_text ||
          data?.payload ||
          null;

        if (pixQrCode || pixText) {
          normalized.pix = { qrcode: pixQrCode, qrcode_text: pixText };
          log.info(TAG, "QR Code PIX extraído da resposta direta", {
            hasQrCode: !!pixQrCode,
            hasText: !!pixText,
          });
        }
      }

      return res.status(200).json(normalized);
    } catch (err) {
      const axiosErr = err as AxiosError;

      if (axiosErr.response) {
        // Erro com resposta da API FreePay (4xx, 5xx)
        log.error(TAG, `Erro na API FreePay: HTTP ${axiosErr.response.status}`, {
          status: axiosErr.response.status,
          statusText: axiosErr.response.statusText,
          data: axiosErr.response.data,
          headers: axiosErr.response.headers,
        });

        const errorData = axiosErr.response.data as any;
        return res.status(axiosErr.response.status >= 500 ? 502 : axiosErr.response.status).json({
          success: false,
          error:
            errorData?.message ||
            errorData?.error ||
            errorData?.errors?.[0]?.message ||
            `Erro FreePay: ${axiosErr.response.status}`,
          freepay_response: errorData,
        });
      } else if (axiosErr.request) {
        // Sem resposta (timeout, rede, etc.)
        log.error(TAG, "Sem resposta da API FreePay (timeout ou erro de rede)", {
          message: axiosErr.message,
          code: axiosErr.code,
        });
        return res.status(504).json({
          success: false,
          error: "Tempo limite excedido ao conectar com o serviço de pagamento. Tente novamente.",
          code: axiosErr.code,
        });
      } else {
        // Erro interno
        log.error(TAG, "Erro interno ao processar checkout", {
          message: (err as Error).message,
          stack: (err as Error).stack,
        });
        return res.status(500).json({
          success: false,
          error: "Erro interno do servidor ao processar o pagamento.",
        });
      }
    }
  });

  // ─────────────────────────────────────────────────────────────────────────
  // POST /api/webhook/freepay
  // Recebe notificações de atualização de status da FreePay
  // Ref: https://freepaybrasil.readme.io/reference/formato-dos-webhooks
  // ─────────────────────────────────────────────────────────────────────────
  app.post("/api/webhook/freepay", (req: Request, res: Response) => {
    const TAG = "WEBHOOK";
    log.info(TAG, "Webhook FreePay recebido", {
      headers: {
        "content-type": req.get("content-type"),
        "user-agent": req.get("user-agent"),
      },
    });

    try {
      const payload = req.body;

      // Estrutura esperada do webhook (ref: documentação FreePay)
      // { Id, CreatedAt, UpdatedAt, ExternalId, PaidAt, Amount, Installments,
      //   PaymentMethod, Status, PostbackUrl }
      const transactionId = payload?.Id || payload?.id;
      const status = payload?.Status || payload?.status;
      const amount = payload?.Amount || payload?.amount;
      const paymentMethod = payload?.PaymentMethod || payload?.payment_method;
      const paidAt = payload?.PaidAt || payload?.paid_at;

      log.info(TAG, "Dados do webhook extraídos", {
        transactionId,
        status,
        amount: amount ? `R$ ${amount}` : "não informado",
        paymentMethod,
        paidAt,
      });

      // Mapeamento de status para ações
      switch (status?.toUpperCase()) {
        case "PAID":
          log.info(TAG, `Pagamento CONFIRMADO para transação ${transactionId}`, {
            amount: `R$ ${amount}`,
            paidAt,
          });
          // TODO: Atualizar status do pedido no banco de dados
          // TODO: Enviar e-mail de confirmação ao cliente
          // TODO: Acionar sistema de fulfillment
          break;

        case "PENDING":
          log.info(TAG, `Transação ${transactionId} aguardando pagamento`);
          break;

        case "REFUSED":
          log.warn(TAG, `Transação ${transactionId} RECUSADA`, { payload });
          // TODO: Notificar cliente sobre recusa
          break;

        case "REFUNDED":
          log.info(TAG, `Transação ${transactionId} ESTORNADA`, { amount: `R$ ${amount}` });
          // TODO: Processar estorno no sistema
          break;

        case "EXPIRED":
          log.warn(TAG, `Transação ${transactionId} EXPIRADA`);
          // TODO: Liberar estoque reservado
          break;

        case "CHARGEBACK":
        case "PRECHARGEBACK":
          log.error(TAG, `Chargeback detectado na transação ${transactionId}`, { payload });
          // TODO: Acionar processo de contestação
          break;

        case "ERROR":
          log.error(TAG, `Erro na transação ${transactionId}`, { payload });
          break;

        default:
          log.warn(TAG, `Status desconhecido recebido: "${status}"`, { payload });
      }

      // Sempre retornar 200 para o FreePay não reenviar o webhook
      return res.status(200).json({ received: true, transactionId, status });
    } catch (err) {
      log.error(TAG, "Erro ao processar webhook", {
        message: (err as Error).message,
        stack: (err as Error).stack,
        body: req.body,
      });
      // Retornar 200 mesmo em caso de erro para evitar reenvios desnecessários
      return res.status(200).json({ received: true, error: "processing_error" });
    }
  });

  // ─────────────────────────────────────────────────────────────────────────
  // POST /api/webhook/freepay/transfer
  // Recebe notificações de atualização de transferências (PIX OUT)
  // ─────────────────────────────────────────────────────────────────────────
  app.post("/api/webhook/freepay/transfer", (req: Request, res: Response) => {
    const TAG = "WEBHOOK-TRANSFER";
    log.info(TAG, "Webhook de transferência FreePay recebido");

    try {
      const payload = req.body;
      const transferId = payload?.Id || payload?.id;
      const status = payload?.Status || payload?.status;
      const totalAmount = payload?.TotalAmount || payload?.total_amount;

      log.info(TAG, "Dados da transferência", {
        transferId,
        status,
        totalAmount: totalAmount ? `R$ ${totalAmount}` : "não informado",
        walletType: payload?.WalletTransactionType,
        reason: payload?.Reason,
      });

      switch (status?.toUpperCase()) {
        case "PAID":
          log.info(TAG, `Transferência ${transferId} REALIZADA com sucesso`);
          break;
        case "PROCESSING":
          log.info(TAG, `Transferência ${transferId} em PROCESSAMENTO`);
          break;
        case "REFUSED":
          log.warn(TAG, `Transferência ${transferId} RECUSADA`, { reason: payload?.Reason });
          break;
        default:
          log.warn(TAG, `Status de transferência desconhecido: "${status}"`);
      }

      return res.status(200).json({ received: true, transferId, status });
    } catch (err) {
      log.error(TAG, "Erro ao processar webhook de transferência", {
        message: (err as Error).message,
      });
      return res.status(200).json({ received: true, error: "processing_error" });
    }
  });

  // ── Middleware de tratamento de erros globais ─────────────────────────────
  app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
    log.error("EXPRESS", `Erro não tratado em ${req.method} ${req.path}`, {
      message: err.message,
      stack: err.stack,
    });
    res.status(500).json({
      success: false,
      error: "Erro interno do servidor.",
    });
  });

  // ── Arquivos estáticos do frontend ────────────────────────────────────────
  app.use(express.static(staticPath));

  // Fallback SPA — serve index.html para todas as rotas não-API
  app.get("*", (req: Request, res: Response) => {
    if (req.path.startsWith("/api/")) {
      log.warn("HTTP", `Rota de API não encontrada: ${req.method} ${req.path}`);
      return res.status(404).json({ success: false, error: "Rota não encontrada." });
    }
    res.sendFile(path.join(staticPath, "index.html"));
  });

  // ── Iniciar servidor ──────────────────────────────────────────────────────
  const port = parseInt(String(process.env.PORT || "3000"), 10);

  server.listen(port, "0.0.0.0", () => {
    log.info("SERVER", `═══════════════════════════════════════════════`);
    log.info("SERVER", `  Livraria Família Cristã — Servidor iniciado`);
    log.info("SERVER", `  URL: http://0.0.0.0:${port}`);
    log.info("SERVER", `  Ambiente: ${process.env.NODE_ENV || "development"}`);
    log.info("SERVER", `  FreePay configurado: ${validateEnv().valid}`);
    log.info("SERVER", `═══════════════════════════════════════════════`);
  });

  // Capturar sinais de encerramento para graceful shutdown
  process.on("SIGTERM", () => {
    log.info("SERVER", "Recebido SIGTERM — encerrando servidor graciosamente...");
    server.close(() => {
      log.info("SERVER", "Servidor encerrado.");
      process.exit(0);
    });
  });

  process.on("SIGINT", () => {
    log.info("SERVER", "Recebido SIGINT — encerrando servidor...");
    server.close(() => {
      log.info("SERVER", "Servidor encerrado.");
      process.exit(0);
    });
  });

  // Capturar exceções não tratadas
  process.on("uncaughtException", (err) => {
    log.error("PROCESS", "Exceção não capturada!", {
      message: err.message,
      stack: err.stack,
    });
    process.exit(1);
  });

  process.on("unhandledRejection", (reason) => {
    log.error("PROCESS", "Promise rejeitada sem tratamento!", { reason });
  });
}

startServer().catch((err) => {
  console.error("[FATAL] Falha ao iniciar servidor:", err);
  process.exit(1);
});
