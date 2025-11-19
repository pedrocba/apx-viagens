import React, { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Printer, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function VisualizarOrcamento() {
  const navigate = useNavigate();
  const printRef = useRef();
  const urlParams = new URLSearchParams(window.location.search);
  const orcamentoId = urlParams.get('id');

  const { data: orcamento, isLoading } = useQuery({
    queryKey: ['orcamento', orcamentoId],
    queryFn: async () => {
      const orcamentos = await base44.entities.Orcamento.list();
      return orcamentos.find(o => o.id === orcamentoId);
    },
    enabled: !!orcamentoId,
  });

  const { data: cliente } = useQuery({
    queryKey: ['cliente', orcamento?.cliente_id],
    queryFn: async () => {
      const clientes = await base44.entities.Cliente.list();
      return clientes.find(c => c.id === orcamento.cliente_id);
    },
    enabled: !!orcamento?.cliente_id,
  });

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return <div className="p-8">Carregando...</div>;
  }

  if (!orcamento) {
    return <div className="p-8">Orçamento não encontrado</div>;
  }

  const temPassagem = orcamento.servico?.includes('PASSAGEM');
  const temHospedagem = orcamento.servico?.includes('HOSPEDAGEM');

  return (
    <>
      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-content, #print-content * {
            visibility: visible;
          }
          #print-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
          .page-break {
            page-break-before: always;
          }
        }
      `}</style>

      <div className="space-y-6">
        {/* Action Buttons */}
        <div className="no-print flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => navigate(createPageUrl('Orcamentos'))}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            Imprimir
          </Button>
        </div>

        {/* Print Content */}
        <div id="print-content" ref={printRef} className="bg-white p-8 rounded-lg shadow-lg">
          {/* Header */}
          <div className="flex items-start justify-between mb-8 pb-6 border-b-2 border-blue-600">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">APX</span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-800">APX Viagens</h1>
                  <p className="text-slate-600">Sua parceira em viagens</p>
                </div>
              </div>
              <div className="text-sm text-slate-600 space-y-1">
                <p>contato@apxviagens.com.br</p>
                <p>(11) 9999-9999</p>
              </div>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold text-blue-600 mb-2">ORÇAMENTO</h2>
              <div className="space-y-1 text-sm">
                <p><strong>Nº:</strong> {orcamento.numero_atendimento}</p>
                <p><strong>Emissão:</strong> {format(new Date(orcamento.data_emissao), 'dd/MM/yyyy', { locale: ptBR })}</p>
                <p><strong>Validade:</strong> {format(new Date(orcamento.data_validade), 'dd/MM/yyyy', { locale: ptBR })}</p>
              </div>
            </div>
          </div>

          {/* Cliente Info */}
          {cliente && (
            <div className="mb-8 p-4 bg-slate-50 rounded-lg">
              <h3 className="font-bold text-lg mb-3 text-slate-800">Dados do Cliente</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p><strong>Nome:</strong> {cliente.nome_razao_social}</p>
                  <p><strong>CPF/CNPJ:</strong> {cliente.cpf_cnpj}</p>
                  <p><strong>Email:</strong> {cliente.email}</p>
                </div>
                <div>
                  <p><strong>Telefone:</strong> {cliente.telefone}</p>
                  <p><strong>Endereço:</strong> {cliente.endereco}</p>
                  <p><strong>Cidade:</strong> {cliente.cidade} - {cliente.uf}</p>
                </div>
              </div>
            </div>
          )}

          {/* Itinerário de Voos */}
          {temPassagem && orcamento.voos && orcamento.voos.length > 0 && (
            <div className="mb-8">
              <h3 className="font-bold text-xl mb-4 text-blue-600 flex items-center gap-2">
                <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm">✈️</span>
                Itinerário de Voos
              </h3>
              <div className="space-y-4">
                {orcamento.voos.map((voo, index) => (
                  <div key={index} className="p-4 border-2 border-blue-200 rounded-lg bg-blue-50/30">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-bold text-lg text-blue-800">Trecho {index + 1}</div>
                      <div className="text-sm font-semibold text-blue-600">{voo.cia} - Voo {voo.numero_voo}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-slate-600">Saída</p>
                        <p className="font-bold text-lg">{voo.origem}</p>
                        <p className="text-blue-600">{format(new Date(voo.data_saida), 'dd/MM/yyyy', { locale: ptBR })} às {voo.hora_saida}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-600">Chegada</p>
                        <p className="font-bold text-lg">{voo.destino}</p>
                        <p className="text-blue-600">{format(new Date(voo.data_chegada), 'dd/MM/yyyy', { locale: ptBR })} às {voo.hora_chegada}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hospedagem */}
          {temHospedagem && orcamento.hotel_nome && (
            <div className={`mb-8 ${temPassagem ? 'page-break' : ''}`}>
              <h3 className="font-bold text-xl mb-4 text-purple-600 flex items-center gap-2">
                <span className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-sm">🏨</span>
                Hospedagem
              </h3>
              <div className="p-4 border-2 border-purple-200 rounded-lg bg-purple-50/30">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-bold text-lg text-purple-800 mb-2">{orcamento.hotel_nome}</p>
                    <p><strong>Cidade:</strong> {orcamento.cidade_hospedagem}</p>
                    <p><strong>Tipo de Quarto:</strong> {orcamento.tipo_quarto}</p>
                  </div>
                  <div className="text-right">
                    <p><strong>Check-in:</strong> {format(new Date(orcamento.check_in), 'dd/MM/yyyy', { locale: ptBR })}</p>
                    <p><strong>Check-out:</strong> {format(new Date(orcamento.check_out), 'dd/MM/yyyy', { locale: ptBR })}</p>
                    <p><strong>Hóspedes:</strong> {orcamento.numero_hospedes}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Valores e Observações */}
          <div className="page-break">
            <div className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200">
              <h3 className="font-bold text-xl mb-4 text-slate-800">Valor Total</h3>
              <div className="text-right">
                <p className="text-4xl font-bold text-blue-600">
                  R$ {(orcamento.custo_total || 0).toLocaleString('pt-BR', {
                    minimumFractionDigits: 2
                  })}
                </p>
              </div>
            </div>

            {orcamento.observacoes && (
              <div className="mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                <h4 className="font-bold text-slate-800 mb-2">Observações</h4>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{orcamento.observacoes}</p>
              </div>
            )}

            {/* Atenção */}
            <div className="p-6 bg-slate-100 rounded-lg">
              <h3 className="font-bold text-lg mb-3 text-red-600">⚠️ Atenção</h3>
              <ul className="text-sm space-y-2 text-slate-700">
                <li>• Os valores estão sujeitos a alteração sem aviso prévio.</li>
                <li>• Verifique as políticas de cancelamento e remarcação com sua consultora.</li>
                <li>• Documentos necessários: RG, CPF e comprovante de vacina (quando aplicável).</li>
                <li>• Este orçamento tem validade até {format(new Date(orcamento.data_validade), 'dd/MM/yyyy', { locale: ptBR })}.</li>
              </ul>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t text-center text-sm text-slate-600">
              <p className="font-semibold">APX Viagens - Realizando seus sonhos desde 2024</p>
              <p>contato@apxviagens.com.br | (11) 9999-9999</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}