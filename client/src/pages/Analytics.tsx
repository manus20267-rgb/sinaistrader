import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function Analytics() {
  const statsQuery = trpc.trading.getStats.useQuery({ days: 30 });
  const historyQuery = trpc.trading.getHistory.useQuery({ limit: 100 });

  const stats = statsQuery.data;
  const history = historyQuery.data;

  // Prepare data for charts
  const chartData = stats?.dailyStats.map((stat) => ({
    date: stat.date,
    wins: stat.wins,
    losses: stat.losses,
    draws: stat.draws,
    total: stat.totalSignals,
    winRate: stat.winRate ? parseFloat(stat.winRate.toString()) : 0,
  })) || [];

  // Calculate statistics
  const totalSignals = stats?.dailyStats.reduce((sum, s) => sum + s.totalSignals, 0) || 0;
  const totalWins = stats?.dailyStats.reduce((sum, s) => sum + s.wins, 0) || 0;
  const totalLosses = stats?.dailyStats.reduce((sum, s) => sum + s.losses, 0) || 0;
  const overallWinRate = totalSignals > 0 ? ((totalWins / totalSignals) * 100).toFixed(2) : "0";

  // Pair statistics
  const pairStats: Record<string, { wins: number; losses: number; total: number }> = {};
  history?.forEach((signal) => {
    if (!pairStats[signal.pair]) {
      pairStats[signal.pair] = { wins: 0, losses: 0, total: 0 };
    }
    pairStats[signal.pair].total++;
    if (signal.result === "WIN") {
      pairStats[signal.pair].wins++;
    } else if (signal.result === "LOSS") {
      pairStats[signal.pair].losses++;
    }
  });

  const pairChartData = Object.entries(pairStats).map(([pair, stats]) => ({
    name: pair,
    wins: stats.wins,
    losses: stats.losses,
    winRate: stats.total > 0 ? ((stats.wins / stats.total) * 100).toFixed(2) : "0",
  }));

  // Direction statistics
  const directionStats: Record<string, { wins: number; losses: number; total: number }> = {
    CALL: { wins: 0, losses: 0, total: 0 },
    PUT: { wins: 0, losses: 0, total: 0 },
  };

  history?.forEach((signal) => {
    const dir = signal.direction;
    directionStats[dir].total++;
    if (signal.result === "WIN") {
      directionStats[dir].wins++;
    } else if (signal.result === "LOSS") {
      directionStats[dir].losses++;
    }
  });

  const directionChartData = Object.entries(directionStats).map(([direction, stats]) => ({
    name: direction,
    value: stats.total,
    wins: stats.wins,
    losses: stats.losses,
    winRate: stats.total > 0 ? ((stats.wins / stats.total) * 100).toFixed(2) : "0.00",
  }));

  const COLORS = ["#10b981", "#ef4444", "#f59e0b"];

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Análise de Performance</h1>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total de Sinais
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalSignals}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Vitórias
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-500">{totalWins}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Derrotas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-500">{totalLosses}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Taxa de Acerto
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-500">{overallWinRate}%</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Tabs defaultValue="performance" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="pairs">Por Par</TabsTrigger>
            <TabsTrigger value="direction">Por Direção</TabsTrigger>
            <TabsTrigger value="martingale">Martingale</TabsTrigger>
          </TabsList>

          {/* Performance Tab */}
          <TabsContent value="performance">
            <Card>
              <CardHeader>
                <CardTitle>Performance Diária</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="total"
                      stroke="#8884d8"
                      name="Total de Sinais"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="winRate"
                      stroke="#82ca9d"
                      name="Taxa de Acerto (%)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Wins vs Losses Diário</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="wins" stackId="a" fill="#10b981" name="Vitórias" />
                    <Bar dataKey="losses" stackId="a" fill="#ef4444" name="Derrotas" />
                    <Bar dataKey="draws" stackId="a" fill="#f59e0b" name="Empates" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pairs Tab */}
          <TabsContent value="pairs">
            <Card>
              <CardHeader>
                <CardTitle>Performance por Par</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={pairChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="wins" fill="#10b981" name="Vitórias" />
                    <Bar dataKey="losses" fill="#ef4444" name="Derrotas" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {pairChartData.map((pair) => (
                <Card key={pair.name}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium">{pair.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total:</span>
                        <span className="font-bold">{pair.wins + pair.losses}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Vitórias:</span>
                        <span className="font-bold text-green-500">{pair.wins}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Taxa:</span>
                        <span className="font-bold text-blue-500">{pair.winRate}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Direction Tab */}
          <TabsContent value="direction">
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Direção</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <PieChart>
                    <Pie
                      data={directionChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {directionChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {directionChartData.map((dir) => (
                <Card key={dir.name}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium">{dir.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total:</span>
                        <span className="font-bold">{dir.value}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Vitórias:</span>
                        <span className="font-bold text-green-500">{dir.wins}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Taxa:</span>
                        <span className="font-bold text-blue-500">{dir.winRate}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Martingale Tab */}
          <TabsContent value="martingale">
            <Card>
              <CardHeader>
                <CardTitle>Estatísticas de Martingale</CardTitle>
              </CardHeader>
              <CardContent>
                {stats?.martingaleStats && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Total de Sinais Martingale</p>
                      <p className="text-3xl font-bold">
                        {stats.martingaleStats.totalMartingaleSignals}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Taxa de Acerto Martingale</p>
                      <p className="text-3xl font-bold text-blue-500">
                        {stats.martingaleStats.martingaleWinRate.toFixed(2)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Vitórias Martingale</p>
                      <p className="text-3xl font-bold text-green-500">
                        {stats.martingaleStats.martingaleWins}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Derrotas Martingale</p>
                      <p className="text-3xl font-bold text-red-500">
                        {stats.martingaleStats.martingaleLosses}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Max Perdas Consecutivas</p>
                      <p className="text-3xl font-bold">
                        {stats.martingaleStats.maxConsecutiveLosses}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
