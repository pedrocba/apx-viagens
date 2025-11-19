import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  TrendingUp,
  DollarSign,
  FileText,
  Receipt,
  Users,
  Plane,
  Hotel
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Dashboard() {
  const { data: faturas = [] } = useQuery({
    queryKey: ['faturas'],
    queryFn: () => base44.entities.Fatura.list(),
  });

  const { data: orcamentos = [] } = useQuery({
    queryKey: ['orcamentos'],
    queryFn: () => base44.entities.Orcamento.list(),
  });

  const { data: movimentacoes = [] } = useQuery({
    queryKey: ['movimentacoes'],
    queryFn: () => base44.entities.MovimentacaoFinanceira.list(),
  });

  const { data: clientes = [] } = useQuery({
    queryKey: ['clientes'],
    queryFn: () => base44.entities.Cliente.list(),
  });

  // Calcular métricas
  const totalFaturado = faturas
    .filter(f => f.status === 'pago')
    .reduce((sum, f) => sum + (f.valor_faturado || 0), 0);

  const faturasPendentes = faturas.filter(f => f.status === 'pendente').length;

  const totalEntradas = movimentacoes
    .filter(m => m.tipo === 'entrada')
    .reduce((sum, m) => sum + (m.valor || 0), 0);

  const totalSaidas = movimentacoes
    .filter(m => m.tipo === 'saida')
    .reduce((sum, m) => sum + (m.valor || 0), 0);

  const saldo = totalEntradas - totalSaidas;

  const stats = [
    {
      title: 'Total Faturado',
      value: `R$ ${totalFaturado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'from-green-500 to-emerald-600',
      bg: 'bg-green-50',
    },
    {
      title: 'Saldo Atual',
      value: `R$ ${saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: 'from-blue-500 to-blue-700',
      bg: 'bg-blue-50',
    },
    {
      title: 'Orçamentos',
      value: orcamentos.length,
      icon: FileText,
      color: 'from-purple-500 to-purple-700',
      bg: 'bg-purple-50',
    },
    {
      title: 'Faturas Pendentes',
      value: faturasPendentes,
      icon: Receipt,
      color: 'from-yellow-500 to-amber-600',
      bg: 'bg-yellow-50',
    },
    {
      title: 'Clientes Ativos',
      value: clientes.length,
      icon: Users,
      color: 'from-pink-500 to-rose-600',
      bg: 'bg-pink-50',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-slate-800 mb-2">Dashboard</h1>
        <p className="text-slate-600">Visão geral da sua agência de viagens</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-600 mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Últimas Faturas */}
        <Card className="shadow-lg">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-blue-600" />
              Últimas Faturas
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {faturas.slice(0, 5).map((fatura) => (
                <div key={fatura.id} className="p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-800">
                        Fatura #{fatura.numero_venda}
                      </p>
                      <p className="text-sm text-slate-500">
                        {format(new Date(fatura.data_venda), 'dd/MM/yyyy', { locale: ptBR })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-800">
                        R$ {(fatura.valor_faturado || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          fatura.status === 'pago'
                            ? 'bg-green-100 text-green-700'
                            : fatura.status === 'pendente'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {fatura.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Últimos Orçamentos */}
        <Card className="shadow-lg">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-600" />
              Últimos Orçamentos
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {orcamentos.slice(0, 5).map((orc) => (
                <div key={orc.id} className="p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {orc.servico?.includes('PASSAGEM') && (
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Plane className="w-5 h-5 text-blue-600" />
                        </div>
                      )}
                      {orc.servico?.includes('HOSPEDAGEM') && (
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Hotel className="w-5 h-5 text-purple-600" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-slate-800">
                          Orçamento #{orc.numero_atendimento}
                        </p>
                        <p className="text-sm text-slate-500">{orc.servico}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-800">
                        R$ {(orc.custo_total || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          orc.status === 'aceito'
                            ? 'bg-green-100 text-green-700'
                            : orc.status === 'enviado'
                            ? 'bg-blue-100 text-blue-700'
                            : orc.status === 'recusado'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {orc.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}