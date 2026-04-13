# ─────────────────────────────────────────────────────────────────────────────
# Dockerfile — Livraria Família Cristã
# Build multi-stage otimizado para Railway
# ─────────────────────────────────────────────────────────────────────────────

# ── Stage 1: Base com Node + pnpm ─────────────────────────────────────────────
FROM node:20-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@latest --activate

# ── Stage 2: Build ────────────────────────────────────────────────────────────
FROM base AS build
WORKDIR /usr/src/app

# Copiar arquivos de dependências primeiro (aproveita cache do Docker)
COPY package.json pnpm-lock.yaml ./
COPY patches/ ./patches/

# Instalar dependências (usa cache do pnpm)
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile

# Copiar o restante do código
COPY . .

# Build do frontend (Vite) e do backend (esbuild)
RUN pnpm run build

# ── Stage 3: Runtime (imagem final enxuta) ────────────────────────────────────
FROM base AS runtime
WORKDIR /usr/src/app

# Copiar apenas o necessário para produção
COPY --from=build /usr/src/app/dist ./dist
COPY --from=build /usr/src/app/package.json ./package.json
COPY --from=build /usr/src/app/node_modules ./node_modules

# Variáveis de ambiente padrão
ENV NODE_ENV=production
ENV PORT=3000

# Expor porta (Railway usa a variável PORT automaticamente)
EXPOSE 3000

# Health check interno do Docker
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD node -e "require('http').get('http://localhost:'+process.env.PORT+'/api/health', r => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

# Iniciar servidor
CMD ["node", "dist/server/index.js"]
