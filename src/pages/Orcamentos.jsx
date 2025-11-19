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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Search, Eye, Trash2, Plane, Hotel, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function Orcamentos() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [orcamentoToDelete, setOrcamentoToDelete] = useState(null);

  const { data: orcamentos = [] } = useQuery({
    queryKey: ['orcamentos'],
    queryFn: () => base44.entities.Orcamento.list('-data_emissao'),
  });

  const { data: clientes = [] } = useQuery({
    queryKey: ['clientes'],
    queryFn: () => base44.entities.Cliente.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Orcamento.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['orcamentos']);
      toast.success('Orçamento excluído!');
      setOrcamentoToDelete(null);
    },
  });

  const getClienteNome = (clienteId) => {
    const cliente = clientes.find(c => c.id === clienteId);
    return cliente?.nome_razao_social || 'N/A';
  };

  const formatServico = (servico) => {
    if (!servico) return '';
    const formatted = servico.replace('_', ' + ');
    return formatted.charAt(0).toUpperCase() + formatted.slice(1).toLowerCase();
  };

  const filteredOrcamentos = orcamentos.filter((orc) => {
    const matchesSearch =
      orc.numero_atendimento?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      getClienteNome(orc.cliente_id).toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || orc.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDelete = () => {
    if (orcamentoToDelete) {
      deleteMutation.mutate(orcamentoToDelete);
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-slate-800 mb-2">Orçamentos</h1>
            <p className="text-slate-600">Gerencie seus orçamentos de viagens</p>
          </div>
          <Button onClick={() => navigate(createPageUrl('SimularCotacao'))} size="lg">
            <Plus className="w-5 h-5 mr-2" />
            Novo Orçamento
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
                  <SelectItem value="emitido">Emitido</SelectItem>
                  <SelectItem value="enviado">Enviado</SelectItem>
                  <SelectItem value="aceito">Aceito</SelectItem>
                  <SelectItem value="recusado">Recusado</SelectItem>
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
                    <TableHead>Data Emissão</TableHead>
                    <TableHead>Serviço</TableHead>
                    <TableHead>Período</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrcamentos.map((orc) => (
                    <TableRow key={orc.id} className="hover:bg-slate-50">
                      <TableCell className="font-semibold">#{orc.numero_atendimento}</TableCell>
                      <TableCell>{getClienteNome(orc.cliente_id)}</TableCell>
                      <TableCell>
                        {format(new Date(orc.data_emissao), 'dd/MM/yyyy', { locale: ptBR })}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {orc.servico?.includes('PASSAGEM') && (
                            <Plane className="w-4 h-4 text-blue-600" />
                          )}
                          {orc.servico?.includes('HOSPEDAGEM') && (
                            <Hotel className="w-4 h-4 text-purple-600" />
                          )}
                          <span className="text-sm">{formatServico(orc.servico)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {orc.viagem_inicio && orc.viagem_fim && (
                          <span className="text-sm">
                            {format(new Date(orc.viagem_inicio), 'dd/MM', { locale: ptBR })} - {format(new Date(orc.viagem_fim), 'dd/MM', { locale: ptBR })}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="font-semibold">
                        R$ {(orc.custo_total || 0).toLocaleString('pt-BR', {
                          minimumFractionDigits: 2
                        })}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            orc.status === 'aceito'
                              ? 'bg-green-100 text-green-700'
                              : orc.status === 'enviado'
                              ? 'bg-blue-100 text-blue-700'
                              : orc.status === 'recusado'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-slate-100 text-slate-700'
                          }
                        >
                          {orc.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate(createPageUrl('VisualizarOrcamento') + `?id=${orc.id}`)}
                          >
                            <Eye className="w-4 h-4 text-blue-600" />
                          </Button>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setOrcamentoToDelete(orc.id)}
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </AlertDialogTrigger>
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!orcamentoToDelete} onOpenChange={() => setOrcamentoToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente o orçamento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
