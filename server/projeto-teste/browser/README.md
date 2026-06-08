# 🧪 Spectrum RUM Test

Gerador de métricas de teste para validar a página de monitoramento RUM do Spectrum.

## 📦 Setup

### 1. Instalar dependências

```bash
cd projeto-teste/app
npm install
```

### 2. Configurar variáveis de ambiente

Edite o arquivo `.env` com as credenciais do seu projeto:

```env
VITE_SPECTRUM_API_KEY=<sua-api-key>
VITE_SPECTRUM_SERVICE_NAME=spectrum-rum-test
VITE_SPECTRUM_ENDPOINT=http://localhost:3001/ingest
```

**Como obter a API Key:**
1. Acesse http://localhost:3000/projects
2. Copie a API Key do projeto desejado
3. Cole no arquivo `.env`

### 3. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

A aplicação abrirá em `http://localhost:5173`

## 🧬 Como usar

### Ações Disponíveis

#### Testes Individuais
- **⏳ Requisição Lenta** - Simula uma requisição HTTP lenta
- **📄 Página Lenta** - Simula um carregamento de página demorado
- **💥 Erro JS** - Dispara um erro JavaScript
- **🌐 Erro de Rede** - Simula uma falha de conexão
- **⚙️ Script Longo** - Executa um script que leva tempo

#### Testes em Lote
- **🚨 3x Erros** - Dispara 3 erros de uma vez
- **⏳ 3x Requisições Lentas** - Dispara 3 requisições lentas

## 📊 O que é monitorado?

- ✅ **Page Load Time**: Tempo de carregamento da página
- ✅ **TTI**: Tempo até a página ficar interativa
- ✅ **JS Errors**: Erros não tratados de JavaScript
- ✅ **Network**: Requisições lentas (>1s)
- ✅ **Device**: Desktop vs Mobile
- ✅ **Long Tasks**: Scripts que levam muito tempo

## 🔗 Visualizar Dados

Após executar as ações, os dados aparecem em:

```
http://localhost:3000/rum/:projectId
```

**A página atualiza automaticamente a cada 5 segundos!**

## 🛠️ Estrutura do Projeto

```
app/
├── src/
│   ├── App.tsx          # Componente principal
│   ├── App.css          # Estilos
│   ├── index.css        # Estilos globais
│   └── main.tsx         # Inicialização do SDK
├── package.json         # Dependências
├── tsconfig.json        # Configuração TypeScript
├── vite.config.ts       # Configuração Vite
├── index.html           # HTML base
├── .env                 # Variáveis de ambiente
└── .env.example         # Exemplo de .env
```

## 📝 Logs no Console

Abra o DevTools (F12) para ver os logs do SDK:

```
[Spectrum Browser] Monitorando: spectrum-rum-test
[SpectrumBrowser] Enviando para: http://localhost:3001/ingest
[SpectrumBrowser] Sucesso: 201
```

## ⚡ Troubleshooting

### Dados não aparecem na página RUM

1. ✅ Verifique se o backend está rodando (http://localhost:3001)
2. ✅ Verifique a API Key no `.env`
3. ✅ Abra o console do navegador (F12) para verificar logs
4. ✅ Certifique-se que a página RUM está aberta em outra aba

### "API Key inválida"

- Certifique-se de copiar a API Key correta do projeto
- Regenere a chave se necessário

### Requisições lentas não aparecem

- A página RUM filtra requisições > 1s
- Use o botão "⏳ Requisição Lenta" que já simula >1s

## 📚 Referências

- [Spectrum SDK Browser](../../SDKs/sdk-browser/)
- [RUM Page](../../client/src/pages/MonitoringRUM.tsx)

## 🚀 Próximos Passos

Após validar os dados na página RUM, você pode:

1. Customizar os eventos que são enviados
2. Adicionar mais tipos de métricas
3. Integrar com seu projeto real
4. Configurar alertas baseado em limiares
