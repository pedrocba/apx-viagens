import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Save, Plane, Hotel } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function NovaFatura() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [incluirPassagem, setIncluirPassagem] = useState(true);
  const [incluirHospedagem, setIncluirHospedagem] = useState(false);

  const [formData, setFormData] = useState({
    numero_venda: '',
    cliente_id: '',
    tipo_produto: 'passagem_aerea',
    data_venda: new Date().toISOString().split('T')[0],
    data_emissao: new Date().toISOString().split('T')[0],
    data_vencimento: new Date().toISOString().split('T')[0],
    vendedor: '',
    passageiros: [{ nome: '', documento: '' }],
    fornecedor: '',
    trechos: [{ origem: '', destino: '', data: '' }],
    hotel_nome: '',
    cidade_hospedagem: '',
    check_in: '',
    check_out: '',
    numero_hospedes: 1,
    tipo_quarto: '',
    valor_bilhete: 0,
    taxa_embarque: 0,
    taxa_rav: 0,
    valor_total: 0,
    valor_faturado: 0,
    observacoes: '',
    status: 'pendente',
  });

  const { data: clientes = [] } = useQuery({
    queryKey: ['clientes'],
    queryFn: () => base44.entities.Cliente.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Fatura.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['faturas']);
      toast.success('Fatura criada com sucesso!');
      navigate(createPageUrl('Faturas'));
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const valorTotal =
      Number(formData.valor_bilhete) +
      Number(formData.taxa_embarque) +
      Number(formData.taxa_rav);

    // Determinar tipo_produto baseado nas seleções
    let tipoProduto = 'passagem_aerea';
    if (incluirPassagem && incluirHospedagem) {
      tipoProduto = 'pacote_completo';
    } else if (incluirHospedagem) {
      tipoProduto = 'hospedagem';
    }

    createMutation.mutate({
      ...formData,
      tipo_produto: tipoProduto,
      valor_total: valorTotal,
      valor_faturado: formData.valor_faturado || valorTotal,
    });
  };

  const addPassageiro = () => {
    setFormData({
      ...formData,
      passageiros: [...formData.passageiros, { nome: '', documento: '' }],
    });
  };

  const removePassageiro = (index) => {
    setFormData({
      ...formData,
      passageiros: formData.passageiros.filter((_, i) => i !== index),
    });
  };

  const updatePassageiro = (index, field, value) => {
    const newPassageiros = [...formData.passageiros];
    newPassageiros[index] = { ...newPassageiros[index], [field]: value };
    setFormData({ ...formData, passageiros: newPassageiros });
  };

  const addTrecho = () => {
    setFormData({
      ...formData,
      trechos: [...formData.trechos, { origem: '', destino: '', data: '' }],
    });
  };

  const removeTrecho = (index) => {
    setFormData({
      ...formData,
      trechos: formData.trechos.filter((_, i) => i !== index),
    });
  };

  const updateTrecho = (index, field, value) => {
    const newTrechos = [...formData.trechos];
    newTrechos[index] = { ...newTrechos[index], [field]: value };
    setFormData({ ...formData, trechos: newTrechos });
  };

  return (
    <div className="space-y-6">
      <div>
<h1 className="text-4xl font-bold text-slate-800 mb-2">Nova Fatura</h1>
        <p className="text-slate-600">Crie uma nova fatura de viagem</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          {/* Informações Básicas */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="numero_venda">Número da Venda *</Label>
                  <Input
                    id="numero_venda"
                    value={formData.numero_venda}
                    onChange={(e) => setFormData({ ...formData, numero_venda: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="cliente_id">Cliente *</Label>
                  <Select
                    value={formData.cliente_id}
                    onValueChange={(value) => setFormData({ ...formData, cliente_id: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      {clientes.map((cliente) => (
                        <SelectItem key={cliente.id} value={cliente.id}>
                          {cliente.nome_razao_social}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label className="mb-3 block">Serviços Incluídos *</Label>
                <div className="flex gap-6">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="incluir_passagem"
                      checked={incluirPassagem}
                      onCheckedChange={setIncluirPassagem}
                    />
                    <label
                      htmlFor="incluir_passagem"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex items-center gap-2"
                    >
                      <Plane className="w-4 h-4 text-blue-600" />
                      Passagem Aérea
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="incluir_hospedagem"
                      checked={incluirHospedagem}
                      onCheckedChange={setIncluirHospedagem}
                    />
                    <label
                      htmlFor="incluir_hospedagem"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex items-center gap-2"
                    >
                      <Hotel className="w-4 h-4 text-purple-600" />
                      Hospedagem
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="data_venda">Data da Venda *</Label>
                  <Input
                    id="data_venda"
                    type="date"
                    value={formData.data_venda}
                    onChange={(e) => setFormData({ ...formData, data_venda: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="data_emissao">Data de Emissão</Label>
                  <Input
                    id="data_emissao"
                    type="date"
                    value={formData.data_emissao}
                    onChange={(e) => setFormData({ ...formData, data_emissao: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="data_vencimento">Data de Vencimento</Label>
                  <Input
                    id="data_vencimento"
                    type="date"
                    value={formData.data_vencimento}
                    onChange={(e) => setFormData({ ...formData, data_vencimento: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="vendedor">Vendedor</Label>
                  <Input
                    id="vendedor"
                    value={formData.vendedor}
                    onChange={(e) => setFormData({ ...formData, vendedor: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Passageiros */}
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Passageiros</CardTitle>
                <Button type="button" size="sm" onClick={addPassageiro}>
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {formData.passageiros.map((passageiro, index) => (
                <div key={index} className="flex gap-4 items-end">
                  <div className="flex-1">
                    <Label>Nome</Label>
                    <Input
                      value={passageiro.nome}
                      onChange={(e) => updatePassageiro(index, 'nome', e.target.value)}
                    />
                  </div>
                  <div className="flex-1">
                    <Label>Documento</Label>
                    <Input
                      value={passageiro.documento}
                      onChange={(e) => updatePassageiro(index, 'documento', e.target.value)}
                    />
                  </div>
                  {formData.passageiros.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removePassageiro(index)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Passagem Aérea */}
          {incluirPassagem && (
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Passagem Aérea</CardTitle>
                  <Button type="button" size="sm" onClick={addTrecho}>
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Trecho
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="fornecedor">Fornecedor</Label>
                  <Input
                    id="fornecedor"
                    value={formData.fornecedor}
                    onChange={(e) => setFormData({ ...formData, fornecedor: e.target.value })}
                  />
                </div>
                {formData.trechos.map((trecho, index) => (
                  <div key={index} className="flex gap-4 items-end p-4 bg-slate-50 rounded-lg">
                    <div className="flex-1">
                      <Label>Origem</Label>
                      <Input
                        value={trecho.origem}
                        onChange={(e) => updateTrecho(index, 'origem', e.target.value)}
                      />
                    </div>
                    <div className="flex-1">
                      <Label>Destino</Label>
                      <Input
                        value={trecho.destino}
                        onChange={(e) => updateTrecho(index, 'destino', e.target.value)}
                      />
                    </div>
                    <div className="flex-1">
                      <Label>Data</Label>
                      <Input
                        type="date"
                        value={trecho.data}
                        onChange={(e) => updateTrecho(index, 'data', e.target.value)}
                      />
                    </div>
                    {formData.trechos.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeTrecho(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Hospedagem */}
          {incluirHospedagem && (
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Hospedagem</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="hotel_nome">Nome do Hotel</Label>
                    <Input
                      id="hotel_nome"
                      value={formData.hotel_nome}
                      onChange={(e) => setFormData({ ...formData, hotel_nome: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cidade_hospedagem">Cidade</Label>
                    <Input
                      id="cidade_hospedagem"
                      value={formData.cidade_hospedagem}
                      onChange={(e) => setFormData({ ...formData, cidade_hospedagem: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="check_in">Check-in</Label>
                    <Input
                      id="check_in"
                      type="date"
                      value={formData.check_in}
                      onChange={(e) => setFormData({ ...formData, check_in: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="check_out">Check-out</Label>
                    <Input
                      id="check_out"
                      type="date"
                      value={formData.check_out}
                      onChange={(e) => setFormData({ ...formData, check_out: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="numero_hospedes">Número de Hóspedes</Label>
                    <Input
                      id="numero_hospedes"
                      type="number"
                      value={formData.numero_hospedes}
                      onChange={(e) => setFormData({ ...formData, numero_hospedes: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="tipo_quarto">Tipo de Quarto</Label>
                    <Input
                      id="tipo_quarto"
                      value={formData.tipo_quarto}
                      onChange={(e) => setFormData({ ...formData, tipo_quarto: e.target.value })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Valores */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Valores</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="valor_bilhete">Valor do Bilhete</Label>
                  <Input
                    id="valor_bilhete"
                    type="number"
                    step="0.01"
                    value={formData.valor_bilhete}
                    onChange={(e) => setFormData({ ...formData, valor_bilhete: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="taxa_embarque">Taxa de Embarque</Label>
                  <Input
                    id="taxa_embarque"
                    type="number"
                    step="0.01"
                    value={formData.taxa_embarque}
                    onChange={(e) => setFormData({ ...formData, taxa_embarque: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="taxa_rav">Taxa RAV</Label>
                  <Input
                    id="taxa_rav"
                    type="number"
                    step="0.01"
                    value={formData.taxa_rav}
                    onChange={(e) => setFormData({ ...formData, taxa_rav: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="valor_faturado">Valor Faturado</Label>
                  <Input
                    id="valor_faturado"
                    type="number"
                    step="0.01"
                    value={formData.valor_faturado}
                    onChange={(e) => setFormData({ ...formData, valor_faturado: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="observacoes">Observações</Label>
                <Textarea
                  id="observacoes"
                  value={formData.observacoes}
                  onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(createPageUrl('Faturas'))}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-gradient-to-r from-blue-600 to-purple-600"
              disabled={createMutation.isPending}
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar Fatura
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}