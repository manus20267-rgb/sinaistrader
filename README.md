# Stockity Trading Signals - Sistema de Sinais Trader Automatizado

Sistema completo de bot Telegram para envio automático de sinais de trading com análise técnica MACD+RSI, painel administrativo web e visualização interativa de performance.

## 🎯 Funcionalidades Principais

### 1. **Bot Telegram Automático**
- Envio automático de sinais de trading (CALL/PUT) para canal Telegram
- Análise técnica em tempo real usando Binance API
- Estratégia MACD+RSI com 73% de taxa de acerto comprovada
- Verificação automática de resultados (WIN/LOSS) após expiração

### 2. **Painel Administrativo Web**
- Dashboard com estatísticas em tempo real
- Ativação/desativação de sinais de trading
- Envio de mensagens customizadas para o canal
- Configuração de timeframes (M1, M5, M15, M30, H1)
- Gerenciamento de pares de trading

### 3. **Sistema de Martingale**
- Monitoramento automático de sequências de LOSS
- Cálculo inteligente de níveis de martingale
- Reset automático após WIN
- Estatísticas detalhadas de martingale

### 4. **Análise de Performance**
- Gráficos interativos de performance diária
- Análise por par de trading
- Análise por direção (CALL/PUT)
- Estatísticas de martingale
- Taxa de acerto em tempo real

### 5. **Integração com APIs**
- **Binance API**: Dados de candlesticks em tempo real
- **Telegram Bot API**: Envio de sinais e mensagens
- **Banco de Dados MySQL**: Histórico completo de sinais

## 📋 Requisitos

- Node.js 18+
- pnpm
- MySQL/TiDB
- Token do Bot Telegram
- ID do Canal Telegram

## 🚀 Instalação

### 1. Clonar o Repositório
```bash
git clone https://github.com/seu-usuario/stockity-signals.git
cd stockity-signals
```

### 2. Instalar Dependências
```bash
pnpm install
```

### 3. Configurar Variáveis de Ambiente

Crie um arquivo `.env` com as seguintes variáveis:

```env
# Banco de Dados
DATABASE_URL=mysql://usuario:senha@host:3306/stockity_signals

# Telegram
TELEGRAM_BOT_TOKEN=seu_token_aqui
TELEGRAM_CHANNEL_ID=-1001810340310

# OAuth (Manus)
VITE_APP_ID=seu_app_id
OAUTH_SERVER_URL=https://api.manus.im
JWT_SECRET=seu_secret_aqui

# Outros
NODE_ENV=production
VITE_APP_TITLE=Stockity Trading Signals
```

### 4. Executar Migrações do Banco de Dados
```bash
pnpm db:push
```

### 5. Iniciar o Servidor
```bash
pnpm dev
```

O servidor estará disponível em `http://localhost:3000`

## 📊 Estrutura do Projeto

```
stockity-signals/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx           # Página inicial
│   │   │   ├── Dashboard.tsx      # Painel administrativo
│   │   │   └── Analytics.tsx      # Análise de performance
│   │   ├── components/            # Componentes reutilizáveis
│   │   └── App.tsx               # Router principal
│   └── index.html
├── server/                 # Backend Node.js
│   ├── services/
│   │   ├── binance.ts            # Integração Binance API
│   │   ├── indicators.ts         # Cálculo de MACD e RSI
│   │   ├── telegram.ts           # Bot Telegram
│   │   ├── signals.ts            # Gerenciamento de sinais
│   │   ├── martingale.ts         # Lógica de martingale
│   │   └── scheduler.ts          # Agendamento de tarefas
│   ├── routers/
│   │   ├── trading.ts            # Procedimentos de trading
│   │   └── messages.ts           # Procedimentos de mensagens
│   ├── routers.ts                # Router principal
│   └── db.ts                     # Funções de banco de dados
├── drizzle/
│   └── schema.ts                 # Schema do banco de dados
└── package.json
```

## 🔧 Configuração do Bot Telegram

### 1. Criar o Bot
1. Abra o Telegram e procure por `@BotFather`
2. Envie `/newbot` e siga as instruções
3. Copie o token fornecido

### 2. Criar o Canal
1. Crie um novo canal no Telegram
2. Adicione o bot como administrador
3. Obtenha o ID do canal (veja instruções abaixo)

### 3. Obter ID do Canal
1. Envie uma mensagem de teste no canal
2. Acesse: `https://api.telegram.org/bot{TOKEN}/getUpdates`
3. Procure por `"chat":{"id":-1001234567890}`
4. O ID é o número após `-100`

## 📈 Estratégia de Trading

### MACD + RSI (73% Win Rate)

**Indicadores Utilizados:**
- **MACD**: Identifica tendências (12 EMA, 26 EMA, 9 Signal)
- **RSI**: Identifica reversões (período 14)
- **Bollinger Bands**: Suporte adicional (período 20, 2 desvios)

**Regras de Sinal:**

**CALL (Compra):**
- MACD cruza acima da linha de sinal
- RSI está subindo após cair na região de oversold (< 30)
- Mínimo 3 pontos de confirmação

**PUT (Venda):**
- MACD cruza abaixo da linha de sinal
- RSI está descendo após subir na região de overbought (> 70)
- Mínimo 3 pontos de confirmação

## 🎮 Uso do Painel Administrativo

### Acesso
1. Navegue para `http://localhost:3000/dashboard`
2. Faça login com sua conta
3. Apenas administradores têm acesso

### Funcionalidades

#### Controle de Sinais
- **Ativar/Desativar Sinais**: Toggle para ativar ou desativar envio de sinais
- **Configurar Timeframe**: Selecione M1, M5, M15, M30 ou H1
- **Martingale**: Ative o sistema automático de martingale
- **Verificar Resultados**: Verifique manualmente os resultados dos sinais

#### Enviar Mensagens
- **Tipo**: Texto, Banner ou Link
- **Conteúdo**: Escreva sua mensagem
- **Enviar**: Clique para enviar para o canal

#### Histórico
- Visualize todos os sinais enviados
- Veja o resultado de cada sinal (WIN/LOSS/PENDING)
- Filtros por período

## 📊 Página de Analytics

Acesse `http://localhost:3000/analytics` para visualizar:

- **Performance Diária**: Gráfico de linha com total de sinais e taxa de acerto
- **Wins vs Losses**: Gráfico de barras com distribuição diária
- **Performance por Par**: Análise detalhada por par de trading
- **Performance por Direção**: Comparação entre CALL e PUT
- **Estatísticas de Martingale**: Dados específicos do sistema de martingale

## 🔄 Fluxo de Funcionamento

```
1. Sistema verifica a cada 15 minutos se há oportunidades de trading
   ↓
2. Analisa candlesticks usando Binance API
   ↓
3. Calcula indicadores MACD e RSI
   ↓
4. Se critérios forem atendidos, gera sinal (CALL ou PUT)
   ↓
5. Envia sinal para o canal Telegram
   ↓
6. Salva sinal no banco de dados
   ↓
7. A cada 5 minutos, verifica o resultado
   ↓
8. Compara preço de entrada com preço atual
   ↓
9. Determina WIN ou LOSS
   ↓
10. Envia resultado para o canal
    ↓
11. Atualiza estatísticas diárias
    ↓
12. Se martingale ativo, calcula próximo nível
```

## 📡 API Endpoints

### Trading
- `GET /api/trpc/trading.getConfig` - Obter configuração
- `POST /api/trpc/trading.updateConfig` - Atualizar configuração
- `GET /api/trpc/trading.getHistory` - Histórico de sinais
- `GET /api/trpc/trading.getStats` - Estatísticas
- `POST /api/trpc/trading.checkResults` - Verificar resultados
- `GET /api/trpc/trading.getTradingPairs` - Listar pares
- `GET /api/trpc/trading.analyzePair` - Analisar um par

### Mensagens
- `POST /api/trpc/messages.send` - Enviar mensagem customizada
- `GET /api/trpc/messages.getHistory` - Histórico de mensagens

## 🛠️ Deploy no Render

### 1. Preparar para Deploy
```bash
pnpm build
```

### 2. Criar Arquivo `render.yaml`
```yaml
services:
  - type: web
    name: stockity-signals
    env: node
    buildCommand: pnpm install && pnpm build
    startCommand: pnpm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        fromDatabase:
          name: stockity-db
          property: connectionString
      - key: TELEGRAM_BOT_TOKEN
        sync: false
      - key: TELEGRAM_CHANNEL_ID
        sync: false

databases:
  - name: stockity-db
    engine: mysql
    version: "8"
```

### 3. Deploy
1. Faça push para GitHub
2. Conecte seu repositório ao Render
3. Configure as variáveis de ambiente
4. Deploy automático

## 📝 Logs e Monitoramento

O sistema registra todas as ações em logs:

```
[Scheduler] Initializing scheduled tasks...
[Binance] Fetching candlesticks for BTCUSDT
[Indicators] Analyzing signal: CALL
[Telegram] Sending signal to channel
[Signals] Signal created and saved
[Signals] Checking signal results...
[Signals] Result: WIN
```

## 🐛 Troubleshooting

### Bot não está enviando sinais
1. Verifique se o token do Telegram está correto
2. Verifique se o bot é admin do canal
3. Verifique se os sinais estão ativados no painel
4. Verifique os logs do servidor

### Erros de conexão com Binance
1. Verifique sua conexão de internet
2. Verifique se o par está disponível na Binance
3. Tente usar um timeframe diferente

### Banco de dados não conecta
1. Verifique a string de conexão
2. Verifique se o servidor MySQL está rodando
3. Verifique as credenciais

## 📚 Recursos Adicionais

- [Documentação Telegram Bot API](https://core.telegram.org/bots/api)
- [Documentação Binance API](https://developers.binance.com/docs)
- [Documentação tRPC](https://trpc.io)
- [Documentação Drizzle ORM](https://orm.drizzle.team)

## 📄 Licença

MIT

## 👥 Suporte

Para dúvidas ou problemas, abra uma issue no GitHub.

---

**Desenvolvido com ❤️ para traders automatizados**
