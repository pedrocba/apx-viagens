import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload } from 'lucide-react';

export default function ImportarCotacao() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-slate-800 mb-2">Importar Cotações</h1>
        <p className="text-slate-600">Importe cotações de arquivos externos</p>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-6 h-6 text-purple-600" />
            Importação de Cotações
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <p className="text-slate-600 mb-4">Esta funcionalidade estará disponível em breve.</p>
            <p className="text-sm text-slate-500">
              Aqui você poderá importar cotações de planilhas e outros formatos de arquivo.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}