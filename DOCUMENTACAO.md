# AstroFlow — App de Signos para ChatGPT (Apps SDK)

> **Objetivo**: entregar, de forma bonita, rápida e confiável, leituras diárias e conteúdos de astrologia (entretenimento) diretamente dentro do ChatGPT, com UX nativa da plataforma, uso do protocolo Model Context Protocol (MCP) para integração segura e respostas consistentes, e crescimento baseado em dados reais.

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

**Identidade visual**: gradientes "aurora/galáxia" (ex.: roxo-azulado → rosa), cantos 16–20px, tipografia legível, contraste AA.

---

## 3) Arquitetura (alto nível) com Model Context Protocol (MCP)

```
ChatGPT (host)
  └─ AstroFlow App (Apps SDK)
      ├─ Componentes UI (iframe sandbox + `window.openai`)
      ├─ MCP Server (Node/TS) – registra ferramentas (tools)
      │   ├─ resource: horoscope-card (ui://widget/horoscope-card.html)
      │   ├─ resource: compatibility-card (ui://widget/compatibility-card.html)
      │   ├─ tool: get_daily_horoscope(sign, locale, style)
      │   ├─ tool: get_compatibility(signA, signB, locale)
      │   ├─ tool: get_birth_chart(dob, time, place?)  [Beta]
      │   └─ tool: get_trends(country?)                [Opcional]
      ├─ OpenAI API (Responses + Structured Outputs) para geração
      └─ Store (Postgres/SQLite/KV): perfis, métricas, A/B, cache
```

- **Structured Outputs** para garantir JSON estável das seções (Amor/Trabalho/Saúde etc.).
- **MCP resources** fornecem componentes HTML para renderização no cliente.
- **MCP tools** expõem funções; o resultado é enviado ao componente via `structuredContent`.
- **`window.openai`** no componente para ler `toolOutput`, persistir `widgetState`, chamar outros tools (*compatibilidade*, *refresh*) e enviar *follow-up turns*.

### 3.1 Implementação MCP
O servidor MCP implementa o protocolo oficial do Model Context Protocol usando o SDK oficial:
- **Registrar resources**: o servidor fornece componentes HTML via `server.registerResource`
- **Registrar tools**: o servidor expõe funções via `server.registerTool`
- **Tipagem com Zod**: os schemas de entrada são definidos com a biblioteca Zod
- **Templates de saída**: cada ferramenta aponta para um componente UI via `openai/outputTemplate`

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

## 5) Backend (MCP Server) — Implementação com SDK Oficial

> Abaixo, o desenho do *tool* principal usando o SDK oficial do Model Context Protocol. Ele chama a OpenAI API (Responses) com *response_format* JSON Schema acima e retorna `structuredContent` para o componente via protocolo MCP.

```ts
import { createMcpServer } from '@modelcontextprotocol/sdk/server/index.js';
import { z } from 'zod';
import { getDailyHoroscope } from './tools/horoscope.js';
import { getCompatibility } from './tools/compatibility.js';

// Create MCP server using the official SDK
const server = createMcpServer({
  config: {
    logging: {
      level: 'info'
    }
  }
});

// Register the horoscope resource
server.registerResource(
  'horoscope-card',
  'ui://widget/horoscope-card.html',
  {},
  async () => ({
    contents: [
      {
        uri: 'ui://widget/horoscope-card.html',
        mimeType: 'text/html+skybridge',
        text: `
<!-- HTML do componente de horóscopo -->
        `.trim(),
      },
    ],
  })
);

// Register the horoscope tool
server.registerTool(
  'get_daily_horoscope',
  {
    title: 'Horóscopo do dia',
    _meta: {
      'openai/outputTemplate': 'ui://widget/horoscope-card.html',
      'openai/toolInvocation/invoking': 'Lendo os astros…',
      'openai/toolInvocation/invoked': 'Pronto!',
    },
    inputSchema: z.object({
      sign: z.string(),
      locale: z.string().default('pt-BR'),
      style: z.enum(['mistico', 'cetico']).default('mistico'),
    }),
  },
  async (args: { sign: string; locale?: string; style?: 'mistico' | 'cetico' }) => {
    const { sign, locale = 'pt-BR', style = 'mistico' } = args;
    const result = await getDailyHoroscope({ sign, locale, style });
    return {
      content: [{ type: 'text', text: `Horóscopo gerado para ${result.structuredContent.sign} em ${result.structuredContent.date}.` }],
      structuredContent: result.structuredContent,
    };
  }
);
```

### 5.1 Compatibilidade (tool secundário)
- Entrada: `signA`, `signB` e `locale`.
- Mesmo padrão de *response_format* com `CompatibilityResponse`.
- Usa o SDK oficial do MCP para registro de ferramentas e recursos.

### 5.2 Mapa Astral (Beta)
- Implementar via *connector* de efemérides (ex.: serviço próprio ou biblioteca). Retornar mínimo: **solar**, **ascendente**, **lunar**. Aviso de precisão e uso recreativo.

---

## 6) Frontend (componente do Apps SDK — HTML/JS)

> O componente roda em *iframe sandbox* e interage com a conversa pelo `window.openai` via protocolo MCP.

```html
<!-- ui://widget/horoscope-card.html -->
<section class="card" role="group" aria-labelledby="t">
  <div class="constellation-bg" id="constellation-bg"></div>
  <div class="content">
    <div class="header">
      <div class="sign-icon" id="sign-icon">⭐</div>
      <h2 id="t" class="title">—</h2>
    </div>
    <p class="date" id="d">—</p>
    
    <div class="tabs" role="tablist" aria-label="Seções">
      <button class="tab" role="tab" aria-selected="true" data-tab="love">Amor</button>
      <button class="tab" role="tab" aria-selected="false" data-tab="career">Trabalho</button>
      <button class="tab" role="tab" aria-selected="false" data-tab="health">Saúde</button>
      <button class="tab" role="tab" aria-selected="false" data-tab="mood">Humor</button>
    </div>
    
    <div class="section-content" id="section">
      <div class="skeleton" style="height: 20px; width: 80%; margin-bottom: 10px;"></div>
      <div class="skeleton" style="height: 20px; width: 90%; margin-bottom: 10px;"></div>
      <div class="skeleton" style="height: 20px; width: 70%;"></div>
    </div>
    
    <div class="mood-indicator">
      <span class="mood-emoji" id="mood-emoji">⏳</span>
      <span id="mood-text">Carregando humor do dia...</span>
    </div>
    
    <p class="extras" id="extras">—</p>
    
    <div class="footer">
      <div class="actions" id="actions-container">
        <!-- Ações do dia serão inseridas aqui -->
      </div>
      <button id="compat" class="primary" type="button">Compatibilidade</button>
    </div>
  </div>
</section>

<script>
  const OAI = window.openai || {};
  let data = (OAI.widgetState && OAI.widgetState.horoscope) || (OAI.toolOutput && OAI.toolOutput.structuredContent) || null;

  // Mapeamento de signos para emojis e cores
  const signData = {
    "Áries": { emoji: "♈", color: "var(--aries)", element: "Fogo" },
    "Touro": { emoji: "♉", color: "var(--taurus)", element: "Terra" },
    "Gêmeos": { emoji: "♊", color: "var(--gemini)", element: "Ar" },
    "Câncer": { emoji: "♋", color: "var(--cancer)", element: "Água" },
    "Leão": { emoji: "♌", color: "var(--leo)", element: "Fogo" },
    "Virgem": { emoji: "♍", color: "var(--virgo)", element: "Terra" },
    "Libra": { emoji: "♎", color: "var(--libra)", element: "Ar" },
    "Escorpião": { emoji: "♏", color: "var(--scorpio)", element: "Água" },
    "Sagitário": { emoji: "♐", color: "var(--sagittarius)", element: "Fogo" },
    "Capricórnio": { emoji: "♑", color: "var(--capricorn)", element: "Terra" },
    "Aquário": { emoji: "♒", color: "var(--aquarius)", element: "Ar" },
    "Peixes": { emoji: "♓", color: "var(--pisces)", element: "Água" }
  };

  function $(sel){ return document.querySelector(sel); }

  function getSignColor(sign) {
    return signData[sign]?.color || "#7b6cff";
  }

  function getSignEmoji(sign) {
    return signData[sign]?.emoji || "⭐";
  }

  function updateConstellationBg(sign) {
    // Em uma implementação real, poderíamos carregar imagens de constelações específicas
    // Por enquanto, vamos alterar o gradiente de fundo com base no signo
    const card = $(".card");
    const color = getSignColor(sign);
    card.style.setProperty('--card', `color-mix(in srgb, ${color} 10%, #111124)`);
  }

  function render() {
    if (!data) return;
    
    // Atualizar título e data
    $("#t").textContent = `${data.sign} — Hoje`;
    $("#sign-icon").textContent = getSignEmoji(data.sign);
    $("#sign-icon").style.backgroundColor = `${getSignColor(data.sign)}22`;
    
    try {
      $("#d").textContent = new Date(data.date).toLocaleDateString(OAI.locale || "pt-BR");
    } catch { 
      $("#d").textContent = data.date; 
    }
    
    // Atualizar conteúdo da seção ativa (amor por padrão)
    $("#section").innerHTML = `<p>${data.sections.love}</p>`;
    
    // Atualizar humor
    if (data.sections.mood) {
      $("#mood-text").textContent = data.sections.mood;
      
      // Mapear humor para emojis
      const mood = data.sections.mood.toLowerCase();
      if (mood.includes("feliz") || mood.includes("ótimo") || mood.includes("bem")) {
        $("#mood-emoji").textContent = "😊";
      } else if (mood.includes("triste") || mood.includes("mal")) {
        $("#mood-emoji").textContent = "😔";
      } else if (mood.includes("ansioso") || mood.includes("nervoso")) {
        $("#mood-emoji").textContent = "😰";
      } else if (mood.includes("apaixonado") || mood.includes("amor")) {
        $("#mood-emoji").textContent = "😍";
      } else if (mood.includes("calmo") || mood.includes("paz")) {
        $("#mood-emoji").textContent = "😌";
      } else {
        $("#mood-emoji").textContent = "🙂";
      }
    }
    
    // Atualizar informações de sorte
    if (data.lucky) {
      const colorDiv = document.createElement("span");
      colorDiv.innerHTML = `Cor: <span class="lucky-color" style="background-color: ${data.lucky.color};"></span>${data.lucky.color} • Nº: ${data.lucky.numbers.join(", ")}`;
      $("#extras").innerHTML = colorDiv.outerHTML;
    }
    
    // Atualizar ações do dia
    const actionsContainer = $("#actions-container");
    actionsContainer.innerHTML = "";
    if (data.actions && data.actions.length > 0) {
      data.actions.forEach(action => {
        const actionItem = document.createElement("div");
        actionItem.className = "action-item";
        actionItem.textContent = action;
        actionsContainer.appendChild(actionItem);
      });
    }
    
    // Atualizar fundo da constelação
    updateConstellationBg(data.sign);
    
    // Remover skeletons após carregar
    setTimeout(() => {
      const skeletons = document.querySelectorAll(".skeleton");
      skeletons.forEach(skel => skel.style.display = "none");
    }, 500);
    
    if (OAI.setWidgetState) OAI.setWidgetState({ horoscope: data });
  }

  // Troca de abas
  document.querySelectorAll("[data-tab]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll("[role='tab']").forEach(b => b.setAttribute("aria-selected", "false"));
      btn.setAttribute("aria-selected", "true");
      const key = btn.getAttribute("data-tab");
      
      // Atualizar conteúdo com base na aba selecionada
      if (data && data.sections && data.sections[key]) {
        $("#section").innerHTML = `<p>${data.sections[key]}</p>`;
        
        // Atualizar humor quando mudar para a aba de humor
        if (key === "mood" && data.sections.mood) {
          $("#mood-text").textContent = data.sections.mood;
        }
      }
    });
  });

  // Botão de compatibilidade
  $("#compat").addEventListener("click", async () => {
    const other = (typeof prompt === "function") ? prompt("Comparar com qual signo?") : null;
    if (!other) return;
    if (!OAI.callTool) { 
      alert("Host não suporta callTool aqui."); 
      return; 
    }
    
    // Mostrar estado de carregamento
    const originalText = $("#compat").textContent;
    $("#compat").textContent = "Analisando...";
    $("#compat").disabled = true;
    
    try {
      const r = await OAI.callTool("get_compatibility", { signA: data.sign, signB: other });
      if (r && r.structuredContent) {
        OAI.sendFollowupTurn && OAI.sendFollowupTurn({ 
          prompt: `Compatibilidade ${data.sign} × ${other}: ${r.structuredContent.score}%` 
        });
      }
    } catch (error) {
      console.error("Erro ao chamar ferramenta de compatibilidade:", error);
      alert("Erro ao calcular compatibilidade. Tente novamente.");
    } finally {
      $("#compat").textContent = originalText;
      $("#compat").disabled = false;
    }
  });

  // Reagir a updates do host
 window.addEventListener("openai:set_globals", () => {
    data = (window.openai.toolOutput && window.openai.toolOutput.structuredContent) || data;
    render();
  });

  // Função para animação de confetes (usada ao carregar)
  function createConfetti() {
    // Em uma implementação real, poderíamos adicionar animação de confetes
    // como microinteração ao carregar o card
    console.log("Confetes animados!");
  }

  // Inicializar
  render();
  
  // Adicionar microinteração após renderização completa
  setTimeout(createConfetti, 1000);
</script>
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
