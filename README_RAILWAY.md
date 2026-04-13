# Deploy no Railway — Livraria Família Cristã

Este projeto está configurado para deploy no [Railway](https://railway.app/) via Docker.

---

## Pré-requisitos

- Conta no [Railway](https://railway.app/)
- Credenciais da [FreePay Brasil](https://app.freepaybrasil.com.br) (Chave Pública e Secreta)
- Repositório no GitHub (ou GitLab)

---

## Passo a Passo para Deploy

### 1. Conectar o repositório ao Railway

1. Acesse [railway.app](https://railway.app/) e faça login
2. Clique em **New Project → Deploy from GitHub repo**
3. Selecione o repositório deste projeto
4. O Railway detectará automaticamente o `Dockerfile`

### 2. Configurar variáveis de ambiente

No painel do Railway, acesse **Variables** e adicione:

| Variável | Valor | Obrigatório |
|---|---|---|
| `FREEPAY_PUBLIC_KEY` | Sua chave pública FreePay | **Sim** |
| `FREEPAY_SECRET_KEY` | Sua chave secreta FreePay | **Sim** |
| `FREEPAY_POSTBACK_URL` | `https://SEU-APP.up.railway.app/api/webhook/freepay` | Recomendado |
| `WEBHOOK_URL` | Mesmo valor de `FREEPAY_POSTBACK_URL` | Recomendado |
| `NODE_ENV` | `production` | **Sim** |

> **Nota:** O Railway define `PORT` automaticamente. Não é necessário configurar manualmente.

### 3. Obter o domínio do app

Após o primeiro deploy:
1. Vá em **Settings → Networking**
2. Clique em **Generate Domain** para obter a URL pública
3. Atualize `FREEPAY_POSTBACK_URL` e `WEBHOOK_URL` com a URL gerada

### 4. Verificar o deploy

Acesse `https://SEU-APP.up.railway.app/api/health` — você deve ver:

```json
{
  "ok": true,
  "timestamp": "2025-...",
  "env": "production",
  "freepay": {
    "configured": true,
    "missing": []
  }
}
```

Se `freepay.configured` for `false`, verifique as variáveis de ambiente.

---

## Estrutura do Projeto

```
.
├── client/              # Frontend React + Vite
│   └── src/
│       ├── pages/
│       │   └── Checkout.tsx    # Página de checkout com integração PIX
│       ├── contexts/
│       │   └── CartContext.tsx  # Gerenciamento do carrinho
│       └── ...
├── server/
│   └── index.ts         # Servidor Express com integração FreePay
├── dist/                # Build gerado (não versionado)
│   ├── public/          # Frontend compilado
│   └── server/          # Backend compilado
├── Dockerfile           # Build multi-stage para Railway
├── railway.toml         # Configuração do Railway
└── .env.example         # Modelo de variáveis de ambiente
```

---

## Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/health` | Health check — verifica configuração |
| `POST` | `/api/checkout` | Cria transação PIX na FreePay |
| `POST` | `/api/webhook/freepay` | Recebe notificações de pagamento |
| `POST` | `/api/webhook/freepay/transfer` | Recebe notificações de transferência |

---

## Logs

O servidor emite logs estruturados com timestamp ISO e nível de severidade:

```
[2025-01-01T12:00:00.000Z] [INFO]  [SERVER] Livraria Família Cristã — Servidor iniciado
[2025-01-01T12:00:01.000Z] [INFO]  [CHECKOUT] Nova requisição de checkout recebida
[2025-01-01T12:00:01.000Z] [INFO]  [CHECKOUT] Total convertido: 120,50 → 12050 centavos (R$ 120,50)
[2025-01-01T12:00:02.000Z] [INFO]  [CHECKOUT] Transação criada com sucesso { transactionId: "...", status: "PENDING" }
[2025-01-01T12:00:05.000Z] [INFO]  [WEBHOOK] Webhook FreePay recebido
[2025-01-01T12:00:05.000Z] [INFO]  [WEBHOOK] Pagamento CONFIRMADO para transação ...
```

Para visualizar os logs no Railway:
- Acesse o painel do projeto → **Deployments** → Clique no deploy ativo → **View Logs**

---

## Integração FreePay

### Fluxo de pagamento PIX

```
Cliente → POST /api/checkout → FreePay API → QR Code PIX → Cliente paga
                                                    ↓
                                          FreePay → POST /api/webhook/freepay
                                                    ↓
                                          Atualizar status do pedido
```

### Campos enviados para a FreePay

```json
{
  "amount": 12050,
  "payment_method": "pix",
  "postback_url": "https://seu-app.up.railway.app/api/webhook/freepay",
  "customer": {
    "name": "João da Silva",
    "email": "joao@exemplo.com",
    "phone": "+5511999999999",
    "document": { "type": "cpf", "number": "12345678900" }
  },
  "items": [
    {
      "name": "Bíblia Sagrada",
      "quantity": 1,
      "unit_price": 12050,
      "description": "Bíblia Sagrada"
    }
  ],
  "metadata": {
    "order_source": "livraria-familia-crista"
  }
}
```

### Status do Webhook

| Status | Descrição |
|---|---|
| `PENDING` | Aguardando pagamento |
| `PAID` | Pagamento confirmado |
| `REFUSED` | Transação recusada |
| `REFUNDED` | Estornada |
| `EXPIRED` | Expirada |
| `CHARGEBACK` | Chargeback |
| `ERROR` | Erro na transação |

---

## Troubleshooting

**`freepay.configured: false` no health check**
→ Verifique se `FREEPAY_PUBLIC_KEY` e `FREEPAY_SECRET_KEY` estão configuradas no Railway.

**Erro 502 no checkout**
→ A FreePay retornou erro. Verifique os logs do Railway para ver a resposta completa.

**QR Code não aparece após o pedido**
→ Verifique se as credenciais FreePay são válidas e se a conta está ativa.

**Webhook não recebido**
→ Confirme que `FREEPAY_POSTBACK_URL` aponta para a URL correta do Railway e que o deploy está ativo.
