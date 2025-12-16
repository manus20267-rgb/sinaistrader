import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, TrendingUp, TrendingDown, Target } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Queries
  const configQuery = trpc.trading.getConfig.useQuery();
  const statsQuery = trpc.trading.getStats.useQuery({ days: 7 });
  const historyQuery = trpc.trading.getHistory.useQuery({ limit: 20 });
  const pairsQuery = trpc.trading.getTradingPairs.useQuery();

  // Mutations
  const updateConfigMutation = trpc.trading.updateConfig.useMutation();
  const sendMessageMutation = trpc.messages.send.useMutation();
  const checkResultsMutation = trpc.trading.checkResults.useMutation();

  // Local state
  const [messageContent, setMessageContent] = useState("");
  const [messageType, setMessageType] = useState<"TEXT" | "BANNER" | "LINK">("TEXT");

  if (!user || user.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Acesso Negado</h1>
          <p className="text-gray-600">Apenas administradores podem acessar o painel.</p>
        </div>
      </div>
    );
  }

  const handleToggleSignals = async (enabled: boolean) => {
    try {
      setLoading(true);
      await updateConfigMutation.mutateAsync({
        signalsEnabled: enabled,
      });
      toast.success(enabled ? "Sinais ativados" : "Sinais desativados");
      configQuery.refetch();
    } catch (error) {
      toast.error("Erro ao atualizar configuração");
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!messageContent.trim()) {
      toast.error("Mensagem não pode estar vazia");
      return;
    }

    try {
      setLoading(true);
      await sendMessageMutation.mutateAsync({
        type: messageType,
        content: messageContent,
      });
      toast.success("Mensagem enviada com sucesso!");
      setMessageContent("");
    } catch (error) {
      toast.error("Erro ao enviar mensagem");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckResults = async () => {
    try {
      setLoading(true);
      const result = await checkResultsMutation.mutateAsync();
      toast.success(`${result.updated} sinais verificados`);
      statsQuery.refetch();
      historyQuery.refetch();
    } catch (error) {
      toast.error("Erro ao verificar resultados");
    } finally {
      setLoading(false);
    }
  };

  const config = configQuery.data;
  const stats = statsQuery.data;
  const history = historyQuery.data;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Painel de Controle</h1>

        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total de Sinais
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.dailyStats.reduce((sum, s) => sum + s.totalSignals, 0)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-500" /> Vitórias
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-500">
                  {stats.dailyStats.reduce((sum, s) => sum + s.wins, 0)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-red-500" /> Derrotas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-500">
                  {stats.dailyStats.reduce((sum, s) => sum + s.losses, 0)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-500" /> Taxa de Acerto
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-500">
                  {stats?.dailyStats?.[0]?.winRate ? parseFloat(stats.dailyStats[0].winRate.toString()).toFixed(2) : "0.00"}%
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Controls */}
        <Tabs defaultValue="control" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="control">Controle</TabsTrigger>
            <TabsTrigger value="messages">Mensagens</TabsTrigger>
            <TabsTrigger value="history">Histórico</TabsTrigger>
          </TabsList>

          {/* Control Tab */}
          <TabsContent value="control" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Ativação de Sinais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Sinais de Trading</p>
                    <p className="text-sm text-gray-600">
                      Ativar/desativar envio de sinais para o canal
                    </p>
                  </div>
                  <Switch
                    checked={config?.signalsEnabled || false}
                    onCheckedChange={handleToggleSignals}
                    disabled={loading}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Configurações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Timeframe</label>
                  <select className="w-full mt-2 p-2 border rounded">
                    <option>M1</option>
                    <option>M5</option>
                    <option selected={config?.timeframe === "M15"}>M15</option>
                    <option>M30</option>
                    <option>H1</option>
                  </select>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div>
                    <p className="font-medium">Martingale</p>
                    <p className="text-sm text-gray-600">
                      Ativar sistema de martingale automático
                    </p>
                  </div>
                  <Switch
                    checked={config?.martingaleEnabled || false}
                    disabled={loading}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Verificação de Resultados</CardTitle>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleCheckResults}
                  disabled={loading}
                  className="w-full"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Verificar Resultados Agora
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Enviar Mensagem Customizada</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Tipo</label>
                  <select
                    value={messageType}
                    onChange={(e) => setMessageType(e.target.value as any)}
                    className="w-full mt-2 p-2 border rounded"
                  >
                    <option value="TEXT">Texto</option>
                    <option value="BANNER">Banner</option>
                    <option value="LINK">Link</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Mensagem</label>
                  <Textarea
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    placeholder="Digite sua mensagem aqui..."
                    className="mt-2"
                    rows={4}
                  />
                </div>

                <Button
                  onClick={handleSendMessage}
                  disabled={loading}
                  className="w-full"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Enviar para o Canal
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Histórico de Sinais</CardTitle>
              </CardHeader>
              <CardContent>
                {history && history.length > 0 ? (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {history.map((signal) => (
                      <div
                        key={signal.id}
                        className="p-3 border rounded flex justify-between items-center"
                      >
                        <div>
                          <p className="font-medium">
                            {signal.pair} - {signal.direction}
                          </p>
                          <p className="text-sm text-gray-600">
                            ${parseFloat(signal.entryPrice).toFixed(8)}
                          </p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`px-2 py-1 rounded text-sm font-medium ${
                              signal.result === "WIN"
                                ? "bg-green-100 text-green-800"
                                : signal.result === "LOSS"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {signal.result}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">Nenhum sinal encontrado</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
