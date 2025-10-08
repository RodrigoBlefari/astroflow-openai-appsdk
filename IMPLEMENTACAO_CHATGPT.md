# Implementação do AstroFlow no ChatGPT

Este documento fornece instruções detalhadas para implantar e usar o app AstroFlow dentro do ChatGPT usando o Apps SDK da OpenAI.

## Pré-requisitos

Antes de começar, você precisará de:

1. Uma chave de API da OpenAI válida
2. Acesso ao programa beta do Apps SDK da OpenAI (atualmente em versão limitada)
3. Uma conta em um provedor de hospedagem (Recomendamos Render.com, Railway, ou Vercel)
4. Git instalado localmente
5. Node.js (v18 ou superior)

## Passo 1: Preparação do Código

O código já está configurado com todas as dependências necessárias. Os principais arquivos que você precisa entender são:

- `server/src/mcp-server.ts` - O servidor MCP que implementa as ferramentas
- `ui/widget/horoscope-card.html` - Componente visual para horóscopo diário
- `ui/widget/compatibility-card.html` - Componente visual para compatibilidade
- `app-manifest.json` - Arquivo de manifesto do app

## Passo 2: Hospedagem do Servidor

### Opção A: Deploy no Render.com (Recomendado)

1. Crie uma conta em [https://render.com](https://render.com)
2. Crie um novo serviço Web
3. Conecte ao seu repositório GitHub (você precisará fazer um fork deste projeto)
4. Configure o ambiente:

```
Runtime: Node
Build Command: npm install && npm run build
Start Command: npm start
```

5. Adicione as variáveis de ambiente:
   - `OPENAI_API_KEY`: Sua chave de API da OpenAI
   - `NODE_ENV`: production
   - `PORT`: 10000 (ou deixe em branco para usar o padrão)
   - `MCP_AUTH_TOKEN`: Um token seguro para autenticação (gerado aleatoriamente)
   - `ASTROFLOW_DEFAULT_LOCALE`: pt-BR
   - `ASTROFLOW_DEFAULT_STYLE`: mistico

6. Anote o URL do seu serviço após o deploy (ex: `https://seu-app.onrender.com`)

### Opção B: Outros provedores

Se estiver usando outro provedor, certifique-se de:
- Instalar as dependências com `npm install`
- Compilar o TypeScript com `npm run build`
- Executar com `npm start`
- Configurar as variáveis de ambiente apropriadamente

## Passo 3: Configuração do Manifesto

Atualize o arquivo `app-manifest.json` com o URL do seu servidor:

```json
{
  "name": "AstroFlow - Horóscopo Diário",
  "description": "Receba seu horóscopo diário personalizado e análises de compatibilidade entre signos diretamente no ChatGPT.",
  "logo_url": "https://example.com/logo.png",
  "contact_email": "seu-email@exemplo.com",
  "legal_info_url": "https://example.com/legal",
  "privacy_policy_url": "https://example.com/privacy",
  "services": {
    "mcp_servers": [
      {
        "url": "https://SEU-SERVIDOR-ONDEMAND.COM/mcp",
        "auth_header_name": "Authorization"
      }
    ]
  }
}
```

Substitua `https://SEU-SERVIDOR-ONDEMAND.COM/mcp` com o URL real do seu servidor + `/mcp`.

## Passo 4: Registro no Apps SDK da OpenAI

**Importante**: Atualmente, o Apps SDK da OpenAI está em versão beta limitada. Você precisará:

1. Acessar [https://platform.openai.com/apps](https://platform.openai.com/apps)
2. Solicitar acesso ao beta do Apps SDK se ainda não tiver
3. Aguardar aprovação da OpenAI

Após receber acesso:

1. Clique em "Create App"
2. Preencha as informações básicas:
   - Nome: AstroFlow - Horóscopo Diário
   - Descrição: Receba seu horóscopo diário personalizado e análises de compatibilidade entre signos diretamente no ChatGPT.
3. No campo "Manifest", cole o conteúdo do seu arquivo `app-manifest.json`
4. Faça upload de um ícone (recomendado 512x512px)
5. Clique em "Create App"

## Passo 5: Teste Local (Opcional)

Antes de implantar, você pode testar localmente:

1. Instale as dependências: `npm install`
2. Configure as variáveis de ambiente no arquivo `.env`:
   ```
   OPENAI_API_KEY=sua_chave_de_api
   MCP_AUTH_TOKEN=seu_token_de_autenticacao
   ```
3. Execute em modo de desenvolvimento: `npm run dev`
4. Seu servidor estará disponível em `http://localhost:2091`

## Passo 6: Testando no ChatGPT

Após aprovação e registro do app:

1. Acesse o ChatGPT no navegador ou aplicativo
2. O app AstroFlow deve aparecer disponível para uso
3. Tente comandos como:
   - "Me mostre o horóscopo de hoje para Áries"
   - "Qual é a compatibilidade entre Leão e Escorpião?"
   - "Me dê o horóscopo de hoje com detalhes"

## Passo 7: Solução de Problemas

### Problemas Comuns:

1. **Falha na autenticação**: Verifique se o `MCP_AUTH_TOKEN` está configurado corretamente tanto no servidor quanto no manifesto.

2. **Ferramentas não aparecendo**: Verifique se o endpoint `/mcp` está acessível e respondendo corretamente.

3. **Componentes não renderizando**: Verifique se os recursos `horoscope-card` e `compatibility-card` estão registrados corretamente no servidor MCP.

4. **Erro 401/403**: Verifique se o cabeçalho de autorização está configurado corretamente no manifesto.

### Verificação do Servidor:

Você pode testar manualmente seu servidor MCP acessando:
- `https://seu-servidor.com/tools` - para verificar as ferramentas disponíveis
- `https://seu-servidor.com/` - para verificar o status do servidor

## Passo 8: Melhorias Futuras

Após a implementação inicial, você pode considerar:

1. Adicionar mais funcionalidades como mapa astral
2. Implementar preferências do usuário
3. Adicionar suporte a múltiplos idiomas
4. Criar um sistema de notificações
5. Adicionar recursos sociais

## Segurança

- Mantenha sua chave de API da OpenAI em segredo
- Use um `MCP_AUTH_TOKEN` forte e único
- Revogue chaves comprometidas imediatamente
- Monitore o uso da API regularmente

## Considerações Finais

Lembre-se que o Apps SDK da OpenAI está em constante evolução. Fique atento às atualizações da documentação oficial e às mudanças na API. O AstroFlow está configurado com as melhores práticas atuais do protocolo MCP e está pronto para ser usado assim que você receber acesso ao beta do Apps SDK.
