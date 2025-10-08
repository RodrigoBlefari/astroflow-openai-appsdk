# Instruções para Usar o AstroFlow - App de Signos para ChatGPT (Apps SDK)

Este documento fornece um guia passo a passo para configurar, implantar e usar o AstroFlow como um App SDK da OpenAI.

## Pré-requisitos

- Node.js (versão 18 ou superior)
- Conta OpenAI com chave de API válida
- Conta Render.com (para hospedagem) ou outro provedor de hospedagem
- Acesso ao programa beta do Apps SDK da OpenAI

## Passo 1: Configuração Local

### 1.1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/astroflow-openai-appsdk.git
cd astroflow-openai-appsdk
```

### 1.2. Instale as dependências

```bash
npm install
```

### 1.3. Configure as variáveis de ambiente

Copie o arquivo `.env.example` para `.env` e preencha com suas credenciais:

```bash
cp .env.example .env
```

Edite o arquivo `.env` e configure:

```
OPENAI_API_KEY=sua_chave_de_api_da_openai
NODE_ENV=development
PORT=2091
MCP_AUTH_TOKEN=seu_token_de_autenticacao_mcp
ASTROFLOW_DEFAULT_LOCALE=pt-BR
ASTROFLOW_DEFAULT_STYLE=mistico
```

## Passo 2: Execução Local para Testes

### 2.1. Execute o servidor localmente

```bash
npm run dev
```

O servidor iniciará na porta especificada (padrão: 2091).

### 2.2. Verifique se o servidor está funcionando

Acesse `http://localhost:2091/tools` para verificar a lista de ferramentas disponíveis.

## Passo 3: Preparação para Implantação

### 3.1. Crie uma conta no Render.com

Acesse [https://render.com](https://render.com) e crie uma conta gratuita.

### 3.2. Prepare seu repositório para implantação

Certifique-se de que seu código está no GitHub, GitLab ou Bitbucket.

## Passo 4: Implantação no Render.com

### 4.1. No painel do Render.com, clique em "New +"

### 4.2. Selecione "Web Service"

### 4.3. Conecte sua conta ao seu repositório Git

### 4.4. Configure o serviço:

- **Name**: Escolha um nome para seu serviço (ex: astroflow-mcp-server)
- **Environment**: Node
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`
- **Region**: Escolha uma região próxima
- **Instance Type**: Free

### 4.5. Adicione variáveis de ambiente:

Clique em "Advanced" e adicione:

```
OPENAI_API_KEY: sua_chave_de_api_da_openai
NODE_ENV: production
PORT: 10000
MCP_AUTH_TOKEN: seu_token_de_autenticacao_mcp_unico
ASTROFLOW_DEFAULT_LOCALE: pt-BR
ASTROFLOW_DEFAULT_STYLE: mistico
```

### 4.6. Clique em "Create Web Service"

### 4.7. Anote o URL gerado (ex: `https://seu-servico.onrender.com`)

## Passo 5: Configuração do App Manifest

### 5.1. Atualize o arquivo `app-manifest.json`

Substitua `YOUR-SERVER-URL` pelo URL do seu serviço no Render:

```json
{
  "name": "AstroFlow - Horóscopo Diário",
  "description": "Receba seu horóscopo diário personalizado e análises de compatibilidade entre signos diretamente no ChatGPT.",
  "logo_url": "https://example.com/logo.png",
  "contact_email": "contato@astroflow.example.com",
  "legal_info_url": "https://example.com/legal",
  "privacy_policy_url": "https://example.com/privacy",
 "services": {
    "mcp_servers": [
      {
        "url": "https://seu-servico.onrender.com/mcp",
        "auth_header_name": "Authorization"
      }
    ]
  }
}
```

## Passo 6: Registro do App no ChatGPT

### 6.1. Acesse o painel de desenvolvedor do ChatGPT

Acesse [https://platform.openai.com/apps](https://platform.openai.com/apps) (requer acesso ao beta do Apps SDK)

### 6.2. Clique em "Create App"

### 6.3. Preencha as informações:

- **App name**: AstroFlow - Horóscopo Diário
- **Description**: Receba seu horóscopo diário personalizado e análises de compatibilidade entre signos diretamente no ChatGPT.
- **Manifest URL**: Cole o conteúdo do seu `app-manifest.json` como texto

### 6.4. Clique em "Create App"

### 6.5. Siga as instruções para concluir o registro

## Passo 7: Testando o App

### 7.1. No ChatGPT, acesse o seu app AstroFlow

### 7.2. Teste as funcionalidades:

- Peça o horóscopo de hoje para um signo específico: "Me mostre o horóscopo de hoje para Áries"
- Peça análise de compatibilidade: "Qual a compatibilidade entre Leão e Escorpião?"
- Interaja com os cards visuais que aparecem na conversa

## Passo 8: Personalização e Desenvolvimento

### 8.1. Personalizando o design

Você pode modificar os arquivos HTML em `ui/widget/` para alterar aparência dos cards:

- `horoscope-card.html`: Card de horóscopo diário
- `compatibility-card.html`: Card de compatibilidade entre signos

### 8.2. Adicionando novas funcionalidades

Para adicionar novas ferramentas:

1. Crie uma nova função em `server/src/tools/`
2. Adicione a função ao objeto `tools` em `server/src/server.ts`
3. Atualize o endpoint de listagem de ferramentas em `server/src/mcp-server.ts`
4. Crie um componente HTML em `ui/widget/` se necessário
5. Teste localmente e reimplante

## Solução de Problemas

### Erro de autenticação
- Verifique se o `MCP_AUTH_TOKEN` está configurado corretamente tanto no servidor quanto no app manifest
- Confirme que o cabeçalho de autorização está sendo enviado corretamente

### Ferramentas não aparecendo
- Verifique se o endpoint `/tools` retorna as ferramentas corretamente
- Confirme que o schema JSON das ferramentas está correto

### Cards não renderizando
- Verifique se os templates HTML estão acessíveis via `ui://widget/nome-do-arquivo.html`
- Confirme que o `structuredContent` retornado pelas ferramentas está de acordo com os schemas definidos

## Segurança

- Mantenha sua chave de API OpenAI em segredo
- Use tokens de autenticação MCP fortes e únicos
- Revogue chaves comprometidas imediatamente
- Monitore o uso da API regularmente

## Atualizações

Para atualizar o app com novas funcionalidades:

1. Faça as alterações no código localmente
2. Teste completamente
3. Faça commit e push para o repositório
4. A implantação no Render ocorrerá automaticamente
5. Teste novamente após a implantação
