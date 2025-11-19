import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, CheckCircle, Eye, Trash2, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function Faturas() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: faturas = [] } = useQuery({
    queryKey: ['faturas'],
    queryFn: () => base44.entities.Fatura.list('-data_venda'),
  });

  const { data: clientes = [] } = useQuery({
    queryKey: ['clientes'],
    queryFn: () => base44.entities.Cliente.list(),
  });

  const marcarComoPagoMutation = useMutation({
    mutationFn: async (fatura) => {
      await base44.entities.Fatura.update(fatura.id, { status: 'pago' });

      await base44.entities.MovimentacaoFinanceira.create({
        tipo: 'entrada',
        categoria: 'Venda',
        descricao: `Pagamento da Fatura #${fatura.numero_venda}`,
        valor: fatura.valor_faturado,
        data_movimentacao: new Date().toISOString().split('T')[0],
        forma_pagamento: 'A definir',
        fatura_id: fatura.id,
        cliente_id: fatura.cliente_id,
        status: 'concluido',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['faturas']);
      queryClient.invalidateQueries(['movimentacoes']);
      toast.success('Fatura marcada como paga!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Fatura.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['faturas']);
      toast.success('Fatura excluída!');
    },
  });

  const getClienteNome = (clienteId) => {
    const cliente = clientes.find(c => c.id === clienteId);
    return cliente?.nome_razao_social || 'N/A';
  };

  const filteredFaturas = faturas.filter((fatura) => {
    const matchesSearch =
      fatura.numero_venda?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getClienteNome(fatura.cliente_id).toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || fatura.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Faturas</h1>
          <p className="text-slate-600">Gerencie suas faturas de vendas</p>
        </div>
        <Button
          onClick={() => navigate(createPageUrl('NovaFatura'))}
          className="bg-gradient-to-r from-blue-600 to-purple-600"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Fatura
        </Button>
      </div>

      {/* Filters */}
      <Card className="shadow-lg">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                placeholder="Buscar por número ou cliente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Status</SelectItem>
                <SelectItem value="pendente">Pendente</SelectItem>
                <SelectItem value="pago">Pago</SelectItem>
                <SelectItem value="cancelado">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="shadow-lg">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>Número</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Data Venda</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFaturas.map((fatura) => (
                  <TableRow key={fatura.id} className="hover:bg-slate-50">
                    <TableCell className="font-semibold">#{fatura.numero_venda}</TableCell>
                    <TableCell>{getClienteNome(fatura.cliente_id)}</TableCell>
                    <TableCell>
                      {format(new Date(fatura.data_venda), 'dd/MM/yyyy', { locale: ptBR })}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {fatura.tipo_produto?.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold">
                      R$ {(fatura.valor_faturado || 0).toLocaleString('pt-BR', {
                        minimumFractionDigits: 2
                      })}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          fatura.status === 'pago'
                            ? 'bg-green-100 text-green-700'
                            : fatura.status === 'pendente'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }
                      >
                        {fatura.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {fatura.status === 'pendente' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => marcarComoPagoMutation.mutate(fatura)}
                            title="Marcar como pago"
                          >
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            if (confirm('Deseja realmente excluir esta fatura?')) {
                              deleteMutation.mutate(fatura.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}