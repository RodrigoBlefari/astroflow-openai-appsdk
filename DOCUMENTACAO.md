# AstroFlow — App de Signos para ChatGPT (Apps SDK)

> **Objetivo**: entregar, de forma bonita, rápida e confiável, leituras diárias e conteúdos de astrologia (entretenimento) diretamente dentro do ChatGPT, com UX nativa da plataforma, uso de *Structured Outputs* para respostas consistentes e crescimento baseado em dados reais.

---

## 1) Proposta de Valor
- **Ritual diário em 5 segundos**: selecione o signo (ou detecte pelo perfil) → receba o *card* "Hoje" com Amor, Trabalho, Saúde, Humor, Número e Cor da sorte.
- **Personalização opcional**: data/hora/local de nascimento para conteúdos mais ricos (ex.: ascendente e lua). Sempre como entretenimento.
- **Compartilhável e social**: cards prontos para compartilhar; compatibilidade entre signos; ranking semanal.
- **Seguro e elegante**: linguagem positiva, sem conselhos médicos/financeiros; microcopys acessíveis; performance fluida.

---

## 2) UX / UI — Componentes que rodam dentro do ChatGPT

### 2.1 Onboarding (1 tela)
- Escolha do signo ou cálculo automático via data de nascimento.
- Preferências: tom do texto ("místico" ↔ "cético"), tamanho (curto ↔ detalhado), idioma.
- Consentimentos: privacidade e uso de dados (mínimo necessário).

### 2.2 Tela "Hoje"
- **Hero card** com ícone/constelação do signo, gradiente sutil e estado do humor.
- Abas tipo *chip*: **Amor**, **Trabalho**, **Saúde**; bloco **Ações do dia** (3 bullets), **Cor** e **Números**.
- CTA: "Comparar compatibilidade" (abre *widget* secundário) e "Salvar como lembrete diário".

### 2.3 Compatibilidade
- Seletor de 2 signos → cartão com % de sintonia, pontos fortes/tensões e dicas práticas.

### 2.4 Mapa Astral (Beta)
- Perfil opcional que calcula signos solar/ascendente/lunar. (Depende de efemérides externas. Ativar como *labs*.)

### 2.5 Microinterações
- *Skeletons* suaves no carregamento; micro-efeitos nos chips; confete sutil ao concluir perfil.

**Identidade visual**: gradientes “aurora/galáxia” (ex.: roxo-azulado → rosa), cantos 16–20px, tipografia legível, contraste AA.

---

## 3) Arquitetura (alto nível)

```
ChatGPT (host)
  └─ AstroFlow App (Apps SDK)
      ├─ Componentes UI (iframe sandbox + `window.openai`)
      ├─ MCP Server (Node/TS) – registra ferramentas (tools)
      │   ├─ tool: get_daily_horoscope(sign, locale, style)
      │   ├─ tool: get_compatibility(signA, signB, locale)
      │   ├─ tool: get_birth_chart(dob, time, place?)  [Beta]
      │   └─ tool: get_trends(country?)                [Opcional]
      ├─ OpenAI API (Responses + Structured Outputs) para geração
      └─ Store (Postgres/SQLite/KV): perfis, métricas, A/B, cache
```

- **Structured Outputs** para garantir JSON estável das seções (Amor/Trabalho/Saúde etc.).
- **MCP tools** expõem funções; o resultado é enviado ao componente via `structuredContent`.
- **`window.openai`** no componente para ler `toolOutput`, persistir `widgetState`, chamar outros tools (*compatibilidade*, *refresh*) e enviar *follow-up turns*.

---

## 4) Esquemas (JSON) — base para Structured Outputs

### 4.1 Horóscopo do Dia (`HoroscopeResponse`)
```json
{
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "sign": { "type": "string", "enum": ["Áries","Touro","Gêmeos","Câncer","Leão","Virgem","Libra","Escorpião","Sagitário","Capricórnio","Aquário","Peixes"] },
    "date": { "type": "string", "format": "date" },
    "sections": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "love":   { "type": "string", "maxLength": 320 },
        "career": { "type": "string", "maxLength": 320 },
        "health": { "type": "string", "maxLength": 320 },
        "mood":   { "type": "string", "maxLength": 120 }
      },
      "required": ["love","career","health","mood"]
    },
    "lucky": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "color": { "type": "string" },
        "numbers": { "type": "array", "items": { "type": "integer" }, "maxItems": 5 }
      },
      "required": ["color","numbers"]
    },
    "actions": { "type": "array", "items": { "type": "string" }, "maxItems": 3 },
    "safety":  { "type": "array", "items": { "type": "string" }, "maxItems": 2 }
  },
  "required": ["sign","date","sections","lucky","actions"]
}
```

### 4.2 Compatibilidade (`CompatibilityResponse`)
```json
{
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "signA": { "type": "string" },
    "signB": { "type": "string" },
    "score": { "type": "integer", "minimum": 0, "maximum": 100 },
    "highlights": { "type": "array", "items": { "type": "string" }, "maxItems": 5 },
    "frictions":  { "type": "array", "items": { "type": "string" }, "maxItems": 5 },
    "advice":     { "type": "string", "maxLength": 420 }
  },
  "required": ["signA","signB","score","highlights","frictions","advice"]
}
```

> **Nota**: manter `additionalProperties: false` para consistência; limites de tamanho evitam respostas longas.

---

## 5) Backend (MCP Server) — *sketch* em TypeScript

> Abaixo, o desenho do *tool* principal. Ele chama a OpenAI API (Responses) com *response_format* JSON Schema acima e retorna `structuredContent` para o componente.

```ts
// pseudo-código: dentro da configuração do seu MCP server
import OpenAI from "openai";
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

server.registerTool(
  "get_daily_horoscope",
  {
    title: "Horóscopo do dia",
    description: "Gera a leitura diária de um signo",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        sign:   { type: "string" },
        locale: { type: "string", default: "pt-BR" },
        style:  { type: "string", enum: ["mistico","cetico"], default: "mistico" }
      },
      required: ["sign"]
    },
    _meta: {
      "openai/outputTemplate": "ui://widget/horoscope-card.html",
      "openai/toolInvocation/invoking": "Lendo os astros…",
      "openai/toolInvocation/invoked":  "Pronto!"
    }
  },
  async ({ sign, locale = "pt-BR", style = "mistico" }) => {
    const schema = /* JSON Schema do HoroscopeResponse (seção 4.1) */

    const prompt = [
      {
        role: "system",
        content: `Você é um redator de horóscopos. Tom ${style}. Sempre em tom positivo, prático e responsável. Não dê conselhos médicos/financeiros.`
      },
      {
        role: "user",
        content: `Crie o horóscopo de hoje para ${sign}. Responda no esquema solicitado.`
      }
    ];

    const resp = await client.responses.create({
      model: "gpt-4o-mini", // custo/latência ótimos
      input: prompt,
      response_format: {
        type: "json_schema",
        json_schema: { name: "HoroscopeResponse", schema, strict: true }
      },
      // Desative chamadas paralelas de ferramenta quando usar schema estrito
      parallel_tool_calls: false
    });

    const data = JSON.parse(resp.output_text); // objeto válido conforme o schema

    return {
      structuredContent: data,
      content: [{ type: "text", text: `Horóscopo gerado para ${data.sign} em ${data.date}.` }]
    };
  }
);
```

### 5.1 Compatibilidade (tool secundário)
- Entrada: `signA`, `signB` e `locale`.
- Mesmo padrão de *response_format* com `CompatibilityResponse`.

### 5.2 Mapa Astral (Beta)
- Implementar via *connector* de efemérides (ex.: serviço próprio ou biblioteca). Retornar mínimo: **solar**, **ascendente**, **lunar**. Aviso de precisão e uso recreativo.

---

## 6) Frontend (componente do Apps SDK — HTML/JS)

> O componente roda em *iframe sandbox* e interage com a conversa pelo `window.openai`.

```html
<!-- ui://widget/horoscope-card.html -->
<section id="card" style="padding:16px; border-radius:16px;">
  <header>
    <h2 id="title"></h2>
    <p id="date" aria-live="polite"></p>
  </header>
  <nav>
    <button data-tab="love">Amor</button>
    <button data-tab="career">Trabalho</button>
    <button data-tab="health">Saúde</button>
  </nav>
  <article id="section"></article>
  <footer>
    <small id="extras"></small>
    <button id="compat">Ver compatibilidade</button>
  </footer>
  <script>
    const OAI = window.openai;
    let data = OAI.widgetState?.horoscope || OAI.toolOutput?.structuredContent;

    function render() {
      if (!data) return;
      document.querySelector('#title').textContent = `${data.sign} — Hoje`;
      document.querySelector('#date').textContent = new Date(data.date).toLocaleDateString(OAI.locale);
      document.querySelector('#section').textContent = data.sections.love;
      document.querySelector('#extras').textContent = `Cor: ${data.lucky.color} • Nº: ${data.lucky.numbers.join(', ')}`;
      OAI.setWidgetState({ horoscope: data });
    }

    // Troca de abas
    document.querySelectorAll('button[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-tab');
        document.querySelector('#section').textContent = data.sections[key];
      });
    });

    // Ação que chama outro tool
    document.querySelector('#compat').addEventListener('click', async () => {
      const other = prompt('Comparar com qual signo?');
      if (!other) return;
      const r = await OAI.callTool('get_compatibility', { signA: data.sign, signB: other });
      if (r?.structuredContent) {
        OAI.sendFollowupTurn({ prompt: `Compatibilidade ${data.sign} × ${other}: ${r.structuredContent.score}%` });
      }
    });

    // Reagir a updates do host
    window.addEventListener('openai:set_globals', () => {
      data = window.openai.toolOutput?.structuredContent || data;
      render();
    });

    render();
  </script>
</section>
```

---

## 7) Conteúdo & Prompting (padrões)

- **Tom**: encorajador, pragmático, divertido. Evitar determinismos ou fatalismos.
- **Estrutura**: sempre preencher todas as chaves do schema; frases curtas e úteis; uma dica prática por seção.
- **Segurança**: caso o usuário peça conselhos médicos/financeiros, responder com orientação genérica + encorajar buscar profissionais.
- **Localização**: `locale` herdado do host; números e datas no padrão local; nomes dos signos traduzidos.

---

## 8) Dados, Métricas e "sucesso na plataforma"

### 8.1 Eventos mínimos
- `onboarding_completed`, `profile_saved`, `view_today`, `tab_click`, `compatibility_opened`, `share_clicked`.

### 8.2 KPIs
- **D1 Retention** e **D7 Retention** (leitura diária).
- **CTR do lembrete diário** e **share rate** dos cards.
- **Conversão**: visitantes → criadores de perfil → recorrentes.

### 8.3 A/B tests
- Tom "místico" vs "cético"; resumo curto vs detalhado; ordem das abas; CTA principal (Compatibilidade vs Lembrete).

### 8.4 Cache & custo
- Cache por signo+data (24h). *Warm-up* às 00:00 local.
- `gpt-4o-mini` para diário/compatibilidade; modelo maior apenas para mapas/premium.

---

## 9) Roadmap

**Fase 0 — MVP (Semana 1)**
- Tool `get_daily_horoscope` + componente "Hoje".
- 12 ícones de signos + tema escuro/claro.
- Telemetria mínima e cache.

**Fase 1 — Social & Perfil (Semanas 2–3)**
- Perfil com DOB; Lembretes diários; Compatibilidade; Cards compartilháveis (imagem).

**Fase 2 — Profundidade (Semanas 4–6)**
- Mapa Astral (Beta) via efemérides; editor de tom; multilingue PT/EN/ES; *Realtime* (voz) opcional.

**Fase 3 — Premium (Semanas 7+)**
- Relatórios PDF (mapa + tendências semanais), lote de compatibilidades, temas exclusivos. Preparar *agentic commerce* quando disponível.

---

## 10) Qualidade, Acessibilidade e Políticas
- **A11y**: navegação por teclado, foco visível, ARIA em tabs e *live regions*.
- **Políticas**: entretenimento, sem alegações científicas; sem coleta excessiva de dados; botão de apagar perfil.
- **i18n**: textos via *resource file*; detectar `window.openai.locale`.

---

## 11) Checklist para submissão / descoberta
- Ícone 1:1, *screenshots* e vídeo curto.
- Metadados ricos (descrição, categorias, palavras-chave).
- Boas *empty states* e mensagens de erro (ex.: falha no tool → texto humano + botão *Tentar novamente*).

---

## 12) Backlog de "sacadas" para usuário
- **Humor do dia** com emoji; **Widget de foco** (1 ação prática); **Muro de frases** colecionáveis.
- **Modo Offline** (cache no host) para reabrir o card sem nova geração.
- **Coop**: compatibilidade com amigos (ID privado) e ranking levezinho.

---

## 13) Testes manuais rápidos
- Mudança de idioma/tema; layout em *inline* vs *fullscreen*; latência < 1.2s com cache aquecido; datas em fuso do usuário; schema válido sempre.

---

### Anexos (úteis para dev)
- **Schemas JSON** (acima) — copiar e colar.
- **Prompt base** (system):
  > Você é um redator de horóscopos para entretenimento. Escreva em frases curtas, calorosas e úteis; nunca ofereça conselhos médicos, legais ou financeiros; evite determinismo; mantenha o usuário no controle. Preencha todos os campos do schema, em português do Brasil.

- **Erros comuns**
  - Quebra de schema → rever limites de tamanho e `additionalProperties: false`.
  - Paralelismo de ferramentas + schema estrito → desativar `parallel_tool_calls`.
  - Localização → lembre de `window.openai.locale` no componente.

