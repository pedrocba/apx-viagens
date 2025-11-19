import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { DatePicker } from '@/components/ui/date-picker';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Calculator, Plane, Hotel, Plus, Trash2 } from 'lucide-react';
import { createPageUrl } from '../utils';

export default function SimularCotacao() {
  const navigate = useNavigate();
  const [clienteId, setClienteId] = useState('');
  const [servico, setServico] = useState('PASSAGEM');
  const [viagemInicio, setViagemInicio] = useState(null);
  const [viagemFim, setViagemFim] = useState(null);
  const [observacoes, setObservacoes] = useState('');
  const [passagens, setPassagens] = useState([{ tipo: 'adulto', quantidade: 1, custoUnitario: 0 }]);
  const [hospedagens, setHospedagens] = useState([{ descricao: '', noites: 1, custoPorNoite: 0 }]);

  const { data: clientes = [] } = useQuery({
    queryKey: ['clientes'],
    queryFn: () => base44.entities.Cliente.list(),
  });

  const mutation = useMutation({
    mutationFn: (newOrcamento) => base44.entities.Orcamento.create(newOrcamento),
    onSuccess: () => {
      toast.success('Orçamento criado com sucesso!');
      navigate(createPageUrl('Orcamentos'));
    },
    onError: (error) => {
      toast.error('Erro ao criar orçamento:', error.message);
    }
  });

  const handlePassagemChange = (index, field, value) => {
    const newPassagens = [...passagens];
    newPassagens[index][field] = value;
    setPassagens(newPassagens);
  };

  const addPassagem = () => {
    setPassagens([...passagens, { tipo: 'adulto', quantidade: 1, custoUnitario: 0 }]);
  };

  const removePassagem = (index) => {
    const newPassagens = passagens.filter((_, i) => i !== index);
    setPassagens(newPassagens);
  };

  const handleHospedagemChange = (index, field, value) => {
    const newHospedagens = [...hospedagens];
    newHospedagens[index][field] = value;
    setHospedagens(newHospedagens);
  };

  const addHospedagem = () => {
    setHospedagens([...hospedagens, { descricao: '', noites: 1, custoPorNoite: 0 }]);
  };

  const removeHospedagem = (index) => {
    const newHospedagens = hospedagens.filter((_, i) => i !== index);
    setHospedagens(newHospedagens);
  };

  const calcularCustoTotal = () => {
    const custoPassagens = passagens.reduce((total, p) => total + (p.quantidade * p.custoUnitario), 0);
    const custoHospedagens = hospedagens.reduce((total, h) => total + (h.noites * h.custoPorNoite), 0);

    if (servico === 'PASSAGEM') return custoPassagens;
    if (servico === 'HOSPEDAGEM') return custoHospedagens;
    return custoPassagens + custoHospedagens;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const custoTotal = calcularCustoTotal();

    const orcamentoData = {
      cliente_id: clienteId,
      servico,
      viagem_inicio: viagemInicio,
      viagem_fim: viagemFim,
      custo_total: custoTotal,
      status: 'emitido',
      data_emissao: new Date().toISOString(),
      observacoes,
      // Detalhes a serem salvos como JSON
      detalhes_passagens: servico.includes('PASSAGEM') ? JSON.stringify(passagens) : null,
      detalhes_hospedagem: servico.includes('HOSPEDAGEM') ? JSON.stringify(hospedagens) : null,
    };

    mutation.mutate(orcamentoData);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-slate-800 mb-2">Simular Cotação</h1>
        <p className="text-slate-600">Crie um novo orçamento de viagem</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informações Gerais */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Informações Gerais</CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="cliente">Cliente</Label>
              <Select onValueChange={setClienteId} required>
                <SelectTrigger id="cliente">
                  <SelectValue placeholder="Selecione o cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes.map(c => <SelectItem key={c.id} value={c.id}>{c.nome_razao_social}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="servico">Serviço</Label>
              <Select value={servico} onValueChange={setServico}>
                <SelectTrigger id="servico">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PASSAGEM">Passagem Aérea</SelectItem>
                  <SelectItem value="HOSPEDAGEM">Hospedagem</SelectItem>
                  <SelectItem value="PASSAGEM_HOSPEDAGEM">Pacote Completo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="viagem_inicio">Início da Viagem</Label>
              <DatePicker date={viagemInicio} setDate={setViagemInicio} />
            </div>
            <div>
              <Label htmlFor="viagem_fim">Fim da Viagem</Label>
              <DatePicker date={viagemFim} setDate={setViagemFim} />
            </div>
          </CardContent>
        </Card>

        {/* Passagens */}
        {(servico === 'PASSAGEM' || servico === 'PASSAGEM_HOSPEDAGEM') && (
          <Card className="shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Plane className="w-6 h-6 text-blue-600" />
                Passagens Aéreas
              </CardTitle>
              <Button type="button" size="sm" onClick={addPassagem}>
                <Plus className="w-4 h-4 mr-2" /> Adicionar
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {passagens.map((p, index) => (
                <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-slate-50">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Select value={p.tipo} onValueChange={(v) => handlePassagemChange(index, 'tipo', v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="adulto">Adulto</SelectItem>
                        <SelectItem value="crianca">Criança</SelectItem>
                        <SelectItem value="bebe">Bebê</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      placeholder="Quantidade"
                      value={p.quantidade}
                      onChange={(e) => handlePassagemChange(index, 'quantidade', parseInt(e.target.value))}
                    />
                    <Input
                      type="number"
                      placeholder="Custo Unitário"
                      value={p.custoUnitario}
                      onChange={(e) => handlePassagemChange(index, 'custoUnitario', parseFloat(e.target.value))}
                    />
                  </div>
                  <Button type="button" variant="ghost" size="icon" onClick={() => removePassagem(index)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Hospedagem */}
        {(servico === 'HOSPEDAGEM' || servico === 'PASSAGEM_HOSPEDAGEM') && (
          <Card className="shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Hotel className="w-6 h-6 text-purple-600" />
                Hospedagem
              </CardTitle>
              <Button type="button" size="sm" onClick={addHospedagem}>
                <Plus className="w-4 h-4 mr-2" /> Adicionar
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {hospedagens.map((h, index) => (
                <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-slate-50">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      placeholder="Descrição (ex: Hotel, Quarto)"
                      value={h.descricao}
                      onChange={(e) => handleHospedagemChange(index, 'descricao', e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Noites"
                      value={h.noites}
                      onChange={(e) => handleHospedagemChange(index, 'noites', parseInt(e.target.value))}
                    />
                    <Input
                      type="number"
                      placeholder="Custo por Noite"
                      value={h.custoPorNoite}
                      onChange={(e) => handleHospedagemChange(index, 'custoPorNoite', parseFloat(e.target.value))}
                    />
                  </div>
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeHospedagem(index)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Observações e Total */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Resumo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea
                id="observacoes"
                placeholder="Detalhes adicionais, termos e condições..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold">Custo Total:</p>
              <p className="text-3xl font-bold text-blue-600">
                R$ {calcularCustoTotal().toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={mutation.isLoading}>
            {mutation.isLoading ? 'Salvando...' : 'Criar Orçamento'}
          </Button>
        </div>
      </form>
    </div>
  );
}