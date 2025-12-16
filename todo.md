# Stockity Trading Signals - TODO

## Banco de Dados e Estrutura
- [x] Schema para sinais de trading (signals)
- [x] Schema para configurações do sistema (settings)
- [x] Schema para histórico de mensagens (messages)
- [x] Schema para estatísticas (daily_stats)
- [x] Schema para pares de trading (trading_pairs)

## Integração Binance API
- [x] Serviço de conexão com API Binance
- [x] Função para obter candlesticks em tempo real
- [x] Cálculo de indicadores MACD
- [x] Cálculo de indicadores RSI
- [x] Cálculo de Bollinger Bands
- [x] Geração de sinais CALL/PUT baseado na estratégia

## Bot Telegram
- [x] Configuração do bot Telegram
- [x] Envio de sinais para canal
- [x] Envio de mensagens customizadas
- [x] Envio de banners/imagens
- [x] Formatação de mensagens com emojis e markdown
- [x] Validação de credenciais do Telegram

## Sistema de Verificação de Resultados
- [x] Verificação automática de WIN/LOSS após período
- [x] Atualização de resultados no banco de dados
- [x] Envio de resultado para o canal Telegram
- [x] Cálculo de resultado baseado em candlesticks

## Sistema de Martingale
- [x] Lógica de martingale configurável
- [x] Monitoramento de sequências de LOSS
- [x] Cálculo de níveis de martingale
- [x] Reset após WIN
- [x] Estatísticas de martingale

## Painel Administrativo Web
- [x] Dashboard principal com estatísticas
- [x] Controle de ativação/desativação de sinais
- [x] Envio de mensagens customizadas
- [x] Envio de banners e links
- [x] Configuração de timeframes (M1, M5, M15, M30, H1)
- [x] Configuração de pares de trading
- [x] Configuração de martingale
- [x] Verificação manual de resultados

## Página de Visualização Interativa
- [x] Gráfico de performance diária (linha)
- [x] Gráfico Wins vs Losses (barras)
- [x] Histórico de sinais em tempo real
- [x] Estatísticas detalhadas por par
- [x] Estatísticas detalhadas por direção (CALL/PUT)
- [x] Estatísticas de martingale
- [x] Filtros por período

## Procedimentos tRPC
- [x] Procedimentos de trading (config, history, stats)
- [x] Procedimentos de mensagens (send, history)
- [x] Procedimentos de análise de pares

## Agendamento e Automação
- [x] Scheduler para verificação de resultados (5 min)
- [x] Scheduler para geração de sinais (15 min)
- [x] Inicialização automática de tarefas

## Deploy e Documentação
- [x] README.md com instruções completas
- [x] Configuração de variáveis de ambiente
- [x] Instruções para deploy no Render
- [x] Instruções para configurar bot Telegram
- [x] Estrutura do projeto documentada
- [x] Fluxo de funcionamento explicado
