# 🚀 Guia de Deploy no Render

Este guia explica como fazer deploy do Stockity Trading Signals no Render.

## ✅ Pré-requisitos

- Conta no [Render.com](https://render.com)
- Repositório no GitHub (já enviado!)
- Token do Bot Telegram
- ID do Canal Telegram

## 📋 Passo 1: Preparar Variáveis de Ambiente

Antes de fazer deploy, você precisa ter as seguintes informações:

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `TELEGRAM_BOT_TOKEN` | Token do bot Telegram | `8437652132:AAELo9qiUwQHtHhJozwYxxp4PT0NlKVUKFQ` |
| `TELEGRAM_CHANNEL_ID` | ID do canal Telegram | `-1001810340310` |
| `VITE_APP_ID` | ID da aplicação Manus | `seu_app_id` |
| `OAUTH_SERVER_URL` | URL do servidor OAuth | `https://api.manus.im` |
| `JWT_SECRET` | Secret para JWT | `seu_secret_aqui` |
| `OWNER_OPEN_ID` | Open ID do proprietário | `seu_owner_id` |
| `OWNER_NAME` | Nome do proprietário | `Seu Nome` |

## 🔗 Passo 2: Conectar GitHub ao Render

1. Acesse [render.com](https://render.com) e faça login
2. Clique em **"Dashboard"** no menu superior
3. Clique em **"New +"** (botão azul)
4. Selecione **"Web Service"**

## ⚙️ Passo 3: Configurar Web Service

1. Selecione **"Deploy an existing repository"**
2. Clique em **"Connect account"** para conectar GitHub
3. Autorize o Render a acessar seu GitHub
4. Procure por `sinaistrader` e clique em **"Connect"**

## 📝 Passo 4: Configurar Detalhes do Serviço

Preencha os campos com:

| Campo | Valor |
|-------|-------|
| **Name** | `stockity-signals` |
| **Environment** | `Node` |
| **Region** | `Oregon` (ou sua preferência) |
| **Branch** | `main` |
| **Build Command** | `pnpm install && pnpm build` |
| **Start Command** | `pnpm start` |
| **Plan** | `Starter` (gratuito) |

## 🗄️ Passo 5: Criar Banco de Dados MySQL

1. No painel do Render, clique em **"New +"**
2. Selecione **"MySQL"**
3. Preencha:
   - **Name**: `stockity-db`
   - **Database Name**: `stockity_signals`
   - **User**: `admin`
   - **Plan**: `Starter` (gratuito)
4. Clique em **"Create Database"**
5. Aguarde a criação (pode levar alguns minutos)
6. Copie a **Connection String** (será necessária)

## 🔐 Passo 6: Adicionar Variáveis de Ambiente

1. No painel do Web Service, vá para **"Environment"**
2. Clique em **"Add Environment Variable"**
3. Adicione as seguintes variáveis:

```
NODE_ENV=production
VITE_APP_TITLE=Stockity Trading Signals
DATABASE_URL=<cole_a_connection_string_do_banco>
TELEGRAM_BOT_TOKEN=8437652132:AAELo9qiUwQHtHhJozwYxxp4PT0NlKVUKFQ
TELEGRAM_CHANNEL_ID=-1001810340310
VITE_APP_ID=<seu_app_id>
OAUTH_SERVER_URL=https://api.manus.im
JWT_SECRET=<seu_jwt_secret>
OWNER_OPEN_ID=<seu_owner_id>
OWNER_NAME=<seu_nome>
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=<sua_chave>
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
VITE_FRONTEND_FORGE_API_KEY=<sua_chave>
```

## 🚀 Passo 7: Fazer Deploy

1. Clique em **"Create Web Service"**
2. O Render começará a fazer build automaticamente
3. Aguarde a conclusão (pode levar 5-10 minutos)
4. Quando estiver pronto, você verá a URL: `https://stockity-signals.onrender.com`

## 🔄 Passo 8: Executar Migrações do Banco de Dados

Após o deploy bem-sucedido:

1. No painel do Web Service, vá para **"Shell"**
2. Execute:
   ```bash
   pnpm db:push
   ```
3. Aguarde a conclusão

## ✅ Passo 9: Verificar Funcionamento

1. Acesse `https://stockity-signals.onrender.com`
2. Você deve ver a página inicial com informações sobre o sistema
3. Clique em **"Entrar"** para acessar o dashboard
4. Verifique se os sinais estão sendo enviados para o Telegram

## 📊 Monitorar o Deploy

No painel do Render, você pode:

- **Logs**: Ver logs em tempo real (`Logs` tab)
- **Metrics**: Monitorar CPU, memória, etc.
- **Environment**: Gerenciar variáveis de ambiente
- **Settings**: Configurações do serviço

## 🔄 Atualizar o Código

Para fazer atualizações:

```bash
# No seu computador
cd /home/ubuntu/stockity-signals

# Faça as alterações desejadas
# Depois:

git add .
git commit -m "Descrição das alterações"
git push origin main
```

O Render fará deploy automático!

## 🐛 Troubleshooting

### ❌ Build falhou
- Verifique os logs no Render
- Certifique-se que `pnpm install` funciona localmente
- Verifique se todas as dependências estão no `package.json`

### ❌ Banco de dados não conecta
- Verifique se a `DATABASE_URL` está correta
- Verifique se o banco foi criado
- Verifique se as migrações foram executadas

### ❌ Bot não está enviando sinais
- Verifique se `TELEGRAM_BOT_TOKEN` está correto
- Verifique se `TELEGRAM_CHANNEL_ID` está correto
- Verifique os logs do servidor

### ❌ Página em branco
- Verifique os logs do navegador (F12)
- Verifique os logs do Render
- Certifique-se que todas as variáveis de ambiente estão configuradas

## 📞 Suporte

Para mais informações:
- [Documentação Render](https://render.com/docs)
- [Documentação Telegram Bot API](https://core.telegram.org/bots/api)
- [Documentação Binance API](https://developers.binance.com/docs)

---

**Seu projeto está pronto para produção!** 🎉
