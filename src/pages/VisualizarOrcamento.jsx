import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner'; // Assuming a spinner component exists
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  ArrowLeft,
  Printer,
  Plane,
  Hotel,
  User,
  FileText,
  Calendar,
  DollarSign
} from 'lucide-react';
import { createPageUrl } from '../utils';

export default function VisualizarOrcamento() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orcamentoId = searchParams.get('id');

  const { data: orcamento, isLoading, isError } = useQuery({
    queryKey: ['orcamento', orcamentoId],
    queryFn: () => base44.entities.Orcamento.get(orcamentoId),
    enabled: !!orcamentoId,
  });

  const { data: cliente } = useQuery({
    queryKey: ['cliente', orcamento?.cliente_id],
    queryFn: () => base44.entities.Cliente.get(orcamento.cliente_id),
    enabled: !!orcamento?.cliente_id,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="large" />
      </div>
    );
  }

  if (isError || !orcamento) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-red-600">Orçamento não encontrado</h2>
        <Button onClick={() => navigate(createPageUrl('Orcamentos'))} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para Orçamentos
        </Button>
      </div>
    );
  }

  const detalhesPassagens = orcamento.detalhes_passagens ? JSON.parse(orcamento.detalhes_passagens) : [];
  const detalhesHospedagem = orcamento.detalhes_hospedagem ? JSON.parse(orcamento.detalhes_hospedagem) : [];

  const formatServico = (servico) => {
    if (!servico) return '';
    const formatted = servico.replace('_', ' + ');
    return formatted.charAt(0).toUpperCase() + formatted.slice(1).toLowerCase();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 print:hidden">
        <div>
          <Button variant="ghost" onClick={() => navigate(createPageUrl('Orcamentos'))} className="mb-2">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para Orçamentos
          </Button>
          <h1 className="text-4xl font-bold text-slate-800">
            Orçamento #{orcamento.numero_atendimento}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => window.print()} size="lg">
            <Printer className="w-5 h-5 mr-2" />
            Imprimir
          </Button>
        </div>
      </div>

      {/* Orçamento Content */}
      <div className="p-8 bg-white rounded-lg shadow-lg print:shadow-none print:p-0" id="orcamento-print">
        {/* Cabeçalho do Orçamento */}
        <div className="flex justify-between items-start pb-6 border-b-2 border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-2xl">APX</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">APX Viagens</h2>
              <p className="text-slate-500">contato@apxviagens.com</p>
            </div>
          </div>
          <div className="text-right">
            <h3 className="text-xl font-bold">Orçamento #{orcamento.numero_atendimento}</h3>
            <p className="text-slate-600">
              Data: {format(new Date(orcamento.data_emissao), 'dd/MM/yyyy', { locale: ptBR })}
            </p>
          </div>
        </div>

        {/* Informações do Cliente e Viagem */}
        <div className="grid md:grid-cols-2 gap-8 my-6">
          <Card>
            <CardHeader className="flex flex-row items-center gap-2">
              <User className="w-5 h-5 text-blue-600" />
              <CardTitle>Cliente</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-semibold text-lg">{cliente?.nome_razao_social}</p>
              <p className="text-slate-600">{cliente?.email}</p>
              <p className="text-slate-600">CPF/CNPJ: {cliente?.cpf_cnpj}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <CardTitle>Detalhes da Viagem</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-semibold text-lg">{formatServico(orcamento.servico)}</p>
              {orcamento.viagem_inicio && orcamento.viagem_fim && (
                 <p className="text-slate-600">
                   Período: {format(new Date(orcamento.viagem_inicio), 'dd/MM/yyyy', { locale: ptBR })} - {format(new Date(orcamento.viagem_fim), 'dd/MM/yyyy', { locale: ptBR })}
                 </p>
              )}
               <Badge className="mt-2">{orcamento.status}</Badge>
            </CardContent>
          </Card>
        </div>

        {/* Detalhes de Custo */}
        <Card>
          <CardHeader>
            <CardTitle>Detalhes do Orçamento</CardTitle>
          </CardHeader>
          <CardContent>
            {orcamento.servico?.includes('PASSAGEM') && (
              <div className="mb-4">
                <h4 className="font-semibold flex items-center gap-2 mb-2"><Plane className="w-4 h-4"/>Passagens</h4>
                <ul className="list-disc list-inside pl-2 text-slate-700">
                  {detalhesPassagens.map((p, i) => (
                    <li key={i}>{p.quantidade}x Passagem ({p.tipo}) - R$ {p.custoUnitario.toFixed(2)}/un</li>
                  ))}
                </ul>
              </div>
            )}

            {orcamento.servico?.includes('HOSPEDAGEM') && (
               <div className="mb-4">
                <h4 className="font-semibold flex items-center gap-2 mb-2"><Hotel className="w-4 h-4"/>Hospedagem</h4>
                <ul className="list-disc list-inside pl-2 text-slate-700">
                  {detalhesHospedagem.map((h, i) => (
                    <li key={i}>{h.descricao} - {h.noites} noites - R$ {h.custoPorNoite.toFixed(2)}/noite</li>
                  ))}
                </ul>
              </div>
            )}

            {orcamento.observacoes && (
              <div className="mt-6 pt-4 border-t">
                <h4 className="font-semibold mb-2">Observações</h4>
                <p className="text-slate-600 whitespace-pre-wrap">{orcamento.observacoes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Total */}
        <div className="mt-6 text-right">
            <p className="text-lg font-semibold text-slate-700">Valor Total</p>
            <p className="text-4xl font-bold text-blue-600">
              R$ {(orcamento.custo_total || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
        </div>
      </div>
    </div>
  );
}
