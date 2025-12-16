import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, BarChart3, Zap, Shield, ArrowRight } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-500" />
            <span className="text-xl font-bold text-white">Stockity Signals</span>
          </div>
          <div className="flex gap-4">
            {isAuthenticated ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => navigate("/dashboard")}
                  className="text-white border-slate-600 hover:bg-slate-800"
                >
                  Dashboard
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate("/analytics")}
                  className="text-white border-slate-600 hover:bg-slate-800"
                >
                  Analytics
                </Button>
              </>
            ) : (
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Entrar
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className="mb-8">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Sinais de Trading
            <span className="text-blue-500"> Automatizados</span>
          </h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Sistema inteligente de análise técnica com estratégia MACD+RSI. Receba sinais de trading em tempo real no seu canal Telegram e controle tudo através de um painel administrativo profissional.
          </p>
        </div>

        <div className="flex gap-4 justify-center mb-16">
          {isAuthenticated ? (
            <>
              <Button
                size="lg"
                onClick={() => navigate("/dashboard")}
                className="bg-blue-600 hover:bg-blue-700 text-lg"
              >
                Ir para Dashboard <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/analytics")}
                className="text-white border-slate-600 hover:bg-slate-800 text-lg"
              >
                Ver Analytics
              </Button>
            </>
          ) : (
            <>
              <Button
                size="lg"
                onClick={() => (window.location.href = getLoginUrl())}
                className="bg-blue-600 hover:bg-blue-700 text-lg"
              >
                Começar Agora <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-white border-slate-600 hover:bg-slate-800 text-lg"
              >
                Saiba Mais
              </Button>
            </>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="text-4xl font-bold text-green-500 mb-2">73%</div>
            <p className="text-slate-300">Taxa de Acerto Comprovada</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="text-4xl font-bold text-blue-500 mb-2">24/7</div>
            <p className="text-slate-300">Monitoramento Automático</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="text-4xl font-bold text-purple-500 mb-2">∞</div>
            <p className="text-slate-300">Sem Limite de Sinais</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-slate-800/30 border-y border-slate-700 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-white mb-16 text-center">
            Funcionalidades Principais
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-white">
                  <TrendingUp className="w-6 h-6 text-blue-500" />
                  Análise Técnica Automática
                </CardTitle>
              </CardHeader>
              <CardContent className="text-slate-300">
                Estratégia MACD+RSI com análise de candlesticks em tempo real. Sinais gerados automaticamente a cada 15 minutos.
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-white">
                  <Zap className="w-6 h-6 text-yellow-500" />
                  Bot Telegram Integrado
                </CardTitle>
              </CardHeader>
              <CardContent className="text-slate-300">
                Receba sinais diretamente no seu canal Telegram. Mensagens formatadas com emojis, preços e análise técnica.
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-white">
                  <BarChart3 className="w-6 h-6 text-green-500" />
                  Dashboard Administrativo
                </CardTitle>
              </CardHeader>
              <CardContent className="text-slate-300">
                Controle total dos sinais. Ative/desative, configure timeframes, envie mensagens customizadas e monitore performance.
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-white">
                  <Shield className="w-6 h-6 text-purple-500" />
                  Sistema de Martingale
                </CardTitle>
              </CardHeader>
              <CardContent className="text-slate-300">
                Monitoramento automático de perdas consecutivas. Cálculo inteligente de níveis e reset após vitórias.
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-4xl font-bold text-white mb-16 text-center">
          Como Funciona
        </h2>

        <div className="space-y-8">
          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
              1
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">
                Análise em Tempo Real
              </h3>
              <p className="text-slate-300">
                O sistema monitora os pares de trading a cada 15 minutos, analisando candlesticks da Binance usando a estratégia MACD+RSI.
              </p>
            </div>
          </div>

          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
              2
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">
                Geração de Sinais
              </h3>
              <p className="text-slate-300">
                Quando os critérios técnicos são atendidos, um sinal CALL ou PUT é gerado com força (STRONG, MODERATE, WEAK).
              </p>
            </div>
          </div>

          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
              3
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">
                Envio para Telegram
              </h3>
              <p className="text-slate-300">
                O sinal é imediatamente enviado para seu canal Telegram com detalhes: par, direção, preço de entrada, RSI e MACD.
              </p>
            </div>
          </div>

          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
              4
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">
                Verificação de Resultados
              </h3>
              <p className="text-slate-300">
                A cada 5 minutos, o sistema verifica o resultado do sinal comparando o preço de entrada com o preço atual.
              </p>
            </div>
          </div>

          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
              5
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">
                Resultado e Estatísticas
              </h3>
              <p className="text-slate-300">
                O resultado (WIN/LOSS) é enviado para o Telegram e as estatísticas são atualizadas no Dashboard e Analytics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-slate-800/30 border-t border-slate-700 py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Pronto para Começar?
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            Acesse o painel administrativo e comece a receber sinais de trading automaticamente no seu canal Telegram.
          </p>
          {isAuthenticated ? (
            <Button
              size="lg"
              onClick={() => navigate("/dashboard")}
              className="bg-blue-600 hover:bg-blue-700 text-lg"
            >
              Ir para Dashboard <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={() => (window.location.href = getLoginUrl())}
              className="bg-blue-600 hover:bg-blue-700 text-lg"
            >
              Entrar Agora <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-900 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-slate-400">
          <p>© 2024 Stockity Trading Signals. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
