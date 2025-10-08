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
<!doctype html>
<html lang="pt-BR">
<head>
 <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AstroFlow — Horóscopo</title>
  <style>
    :root {
      --bg: #0b14;
      --fg: #eaeaf2;
      --muted: #9aa0aa;
      --card: #111124;
      --chip: #1a3;
      --aries: #FF6B6B;
      --taurus: #4ECDC4;
      --gemini: #FFE66D;
      --cancer: #A8E6CF;
      --leo: #FF9AA2;
      --virgo: #B5EAD7;
      --libra: #C7CEEA;
      --scorpio: #FFB7B2;
      --sagittarius: #E2F0CB;
      --capricorn: #D4A5A5;
      --aquarius: #C5E4FD;
      --pisces: #D291BC;
    }
    
    html, body {
      background: transparent;
      color: var(--fg);
      font: 14px/1.4 system-ui,Segoe UI,Roboto,sans-serif;
      margin: 0;
      overflow-x: hidden;
    }
    
    .card {
      background: var(--card);
      border: 1px solid #26264a;
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 6px 30px rgba(0,0,0,.25);
      position: relative;
      overflow: hidden;
    }
    
    .card::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(123,108,255,0.1) 0%, rgba(11,11,36,0) 70%);
      z-index: 0;
      animation: rotate 10s linear infinite;
    }
    
    .content {
      position: relative;
      z-index: 1;
    }
    
    .header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }
    
    .sign-icon {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      border-radius: 50%;
      background: rgba(123,108,255,0.2);
    }
    
    .title {
      font-weight: 700;
      font-size: 18px;
      margin: 0;
    }
    
    .date {
      color: var(--muted);
      margin: 0 12px;
      font-size: 13px;
    }
    
    .tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
      overflow-x: auto;
      padding-bottom: 4px;
    }
    
    .tab {
      background: var(--chip);
      border: 1px solid #2a2a55;
      color: #cfd2ff;
      padding: 6px 16px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.3s ease;
    }
    
    .tab[aria-selected="true"] {
      outline: 2px solid #7c7cff;
      background: rgba(124,124,255,0.2);
      position: relative;
      overflow: hidden;
    }
    
    .tab[aria-selected="true"]::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,0.2), transparent);
      animation: shimmer 2s infinite;
    }
    
    .section-content {
      margin: 12px 0;
      min-height: 80px;
      position: relative;
    }
    
    .section-content p {
      margin: 0 0 10px 0;
      line-height: 1.5;
    }
    
    .extras {
      color: #c7ffe1;
      margin-top: 12px;
      font-size: 12px;
      padding: 8px 0;
      border-top: 1px solid rgba(255,255,0.1);
    }
    
    .lucky-color {
      display: inline-block;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      margin-right: 4px;
      vertical-align: middle;
    }
    
    .footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
      flex-wrap: wrap;
      gap: 8px;
    }
    
    .actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    
    .action-item {
      background: rgba(124,124,255,0.1);
      border: 1px solid rgba(124,124,255,0.3);
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 12px;
    }
    
    button.primary {
      background: #7b6cff;
      border: 0;
      color: #0b0b14;
      font-weight: 700;
      border-radius: 10px;
      padding: 8px 16px;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }
    
    button.primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(123,108,255,0.4);
    }
    
    button.primary::after {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: linear-gradient(90deg, transparent, rgba(255,255,0.2), transparent);
      transform: translateX(-100%);
      transition: transform 0.6s ease;
    }
    
    button.primary:hover::after {
      transform: translateX(100%);
    }
    
    .mood-indicator {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 8px;
      font-size: 13px;
    }
    
    .mood-emoji {
      font-size: 18px;
    }
    
    @keyframes rotate {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    
    @keyframes shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
    
    @keyframes pulse {
      0% { opacity: 0.6; }
      50% { opacity: 1; }
      100% { opacity: 0.6; }
    }
    
    .skeleton {
      background: linear-gradient(90deg, #2a2a55 25%, #3a3a6a 50%, #2a2a55 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
      border-radius: 8px;
    }
    
    @keyframes skeleton-loading {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    
    .sign-specific {
      transition: all 0.5s ease;
    }
    
    .constellation-bg {
      position: absolute;
      top: 0;
      right: 0;
      width: 100px;
      height: 100px;
      background-size: contain;
      background-repeat: no-repeat;
      opacity: 0.1;
      z-index: 0;
    }
  </style>
</head>
<body>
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
      card.style.setProperty('--card', \`color-mix(in srgb, \${color} 10%, #111124)\`);
    }

    function render() {
      if (!data) return;
      
      // Atualizar título e data
      $("#t").textContent = \`\${data.sign} — Hoje\`;
      $("#sign-icon").textContent = getSignEmoji(data.sign);
      $("#sign-icon").style.backgroundColor = \`\${getSignColor(data.sign)}22\`;
      
      try {
        $("#d").textContent = new Date(data.date).toLocaleDateString(OAI.locale || "pt-BR");
      } catch { 
        $("#d").textContent = data.date; 
      }
      
      // Atualizar conteúdo da seção ativa (amor por padrão)
      $("#section").innerHTML = \`<p>\${data.sections.love}</p>\`;
      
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
        colorDiv.innerHTML = \`Cor: <span class="lucky-color" style="background-color: \${data.lucky.color};"></span>\${data.lucky.color} • Nº: \${data.lucky.numbers.join(", ")}\`;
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
          $("#section").innerHTML = \`<p>\${data.sections[key]}</p>\`;
          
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
            prompt: \`Compatibilidade \${data.sign} × \${other}: \${r.structuredContent.score}%\` 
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
</body>
</html>
        `.trim(),
      },
    ],
  })
);

// Register the compatibility resource
server.registerResource(
  'compatibility-card',
  'ui://widget/compatibility-card.html',
  {},
  async () => ({
    contents: [
      {
        uri: 'ui://widget/compatibility-card.html',
        mimeType: 'text/html+skybridge',
        text: `
<!doctype html>
<html lang="pt-BR">
<head>
 <meta charset="utf-8" />
 <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AstroFlow — Compatibilidade</title>
 <style>
    :root {
      --bg: #0b0b14;
      --fg: #eaeaf2;
      --muted: #9aa0aa;
      --card: #111124;
      --chip: #1a1a33;
      --compat-high: #4ECDC4;
      --compat-medium: #FFE66D;
      --compat-low: #FF6B6B;
    }
    
    html, body {
      background: transparent;
      color: var(--fg);
      font: 14px/1.4 system-ui,Segoe UI,Roboto,sans-serif;
      margin: 0;
      overflow-x: hidden;
    }
    
    .compat-card {
      background: var(--card);
      border: 1px solid #26264a;
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 6px 30px rgba(0,0,0,.25);
      position: relative;
      overflow: hidden;
    }
    
    .compat-card::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(78,205,196,0.1) 0%, rgba(11,1,36,0) 70%);
      z-index: 0;
      animation: rotate 15s linear infinite;
    }
    
    .content {
      position: relative;
      z-index: 1;
    }
    
    .header {
      text-align: center;
      margin-bottom: 16px;
    }
    
    .compat-title {
      font-weight: 700;
      font-size: 20px;
      margin: 0 0 8px 0;
    }
    
    .compat-subtitle {
      color: var(--muted);
      margin: 0;
      font-size: 14px;
    }
    
    .compat-visual {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 20px;
      margin: 16px 0;
      position: relative;
    }
    
    .sign-a, .sign-b {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    
    .sign-icon {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32px;
      border-radius: 50%;
      background: rgba(123,108,255,0.2);
    }
    
    .sign-name {
      font-weight: 600;
      font-size: 16px;
    }
    
    .compat-score-container {
      text-align: center;
    }
    
    .compat-score {
      font-size: 36px;
      font-weight: 800;
      line-height: 1;
      margin: 0;
    }
    
    .compat-indicator {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      margin: 0 auto 8px;
    }
    
    .compat-percentage {
      font-size: 14px;
      color: var(--muted);
    }
    
    .compat-connection {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 120px;
      height: 2px;
      background: linear-gradient(90deg, transparent, #7b6cff, transparent);
      transform: translate(-50%, -50%);
      z-index: -1;
    }
    
    .compat-high .compat-indicator { background: rgba(78,205,196,0.2); }
    .compat-medium .compat-indicator { background: rgba(255,230,109,0.2); }
    .compat-low .compat-indicator { background: rgba(255,107,107,0.2); }
    
    .compat-high .compat-score { color: var(--compat-high); }
    .compat-medium .compat-score { color: var(--compat-medium); }
    .compat-low .compat-score { color: var(--compat-low); }
    
    .compat-high .compat-indicator { color: var(--compat-high); }
    .compat-medium .compat-indicator { color: var(--compat-medium); }
    .compat-low .compat-indicator { color: var(--compat-low); }
    
    .sections {
      margin: 20px 0;
    }
    
    .section {
      margin-bottom: 16px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    
    .section-title {
      font-weight: 600;
      margin: 0 0 8px 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .section-content {
      margin: 0;
      line-height: 1.5;
    }
    
    .highlights { color: var(--compat-high); }
    .frictions { color: var(--compat-low); }
    .advice { color: var(--compat-medium); }
    
    .compat-actions {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin-top: 16px;
    }
    
    button.primary {
      background: #7b6cff;
      border: 0;
      color: #0b0b14;
      font-weight: 700;
      border-radius: 10px;
      padding: 10px 16px;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
      flex: 1;
      max-width: 200px;
    }
    
    button.primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(123,108,255,0.4);
    }
    
    button.primary::after {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: linear-gradient(90deg, transparent, rgba(255,255,0.2), transparent);
      transform: translateX(-100%);
      transition: transform 0.6s ease;
    }
    
    button.primary:hover::after {
      transform: translateX(100%);
    }
    
    @keyframes rotate {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    
    @keyframes pulse {
      0% { opacity: 0.6; }
      50% { opacity: 1; }
      10% { opacity: 0.6; }
    }
    
    .skeleton {
      background: linear-gradient(90deg, #2a2a5 25%, #3a3a6a 50%, #2a2a55 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
      border-radius: 8px;
    }
    
    @keyframes skeleton-loading {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  </style>
</head>
<body>
  <section class="compat-card" role="group" aria-labelledby="compat-title">
    <div class="compat-connection"></div>
    <div class="content">
      <div class="header">
        <h2 id="compat-title" class="compat-title">Compatibilidade</h2>
        <p id="compat-subtitle" class="compat-subtitle">—</p>
      </div>
      
      <div class="compat-visual" id="compat-visual">
        <div class="sign-a">
          <div class="sign-icon" id="sign-a-icon">⭐</div>
          <div class="sign-name" id="sign-a-name">—</div>
        </div>
        
        <div class="compat-score-container">
          <div class="compat-indicator" id="compat-indicator">⏳</div>
          <p class="compat-score" id="compat-score">—</p>
          <p class="compat-percentage">de sintonia</p>
        </div>
        
        <div class="sign-b">
          <div class="sign-icon" id="sign-b-icon">⭐</div>
          <div class="sign-name" id="sign-b-name">—</div>
        </div>
      
      <div class="sections">
        <div class="section">
          <h3 class="section-title highlights">
            <span>✨</span> Pontos Fortes
          </h3>
          <ul id="highlights-list" class="section-content">
            <li><div class="skeleton" style="height: 16px; width: 80%; margin-bottom: 6px;"></div></li>
            <li><div class="skeleton" style="height: 16px; width: 70%; margin-bottom: 6px;"></div></li>
            <li><div class="skeleton" style="height: 16px; width: 90%;"></div></li>
          </ul>
        </div>
        
        <div class="section">
          <h3 class="section-title frictions">
            <span>⚠️</span> Fricções Potenciais
          </h3>
          <ul id="frictions-list" class="section-content">
            <li><div class="skeleton" style="height: 16px; width: 80%; margin-bottom: 6px;"></div></li>
            <li><div class="skeleton" style="height: 16px; width: 70%;"></li>
          </ul>
        </div>
        
        <div class="section">
          <h3 class="section-title advice">
            <span>💡</span> Dica de Convivência
          </h3>
          <p id="advice-content" class="section-content">
            <div class="skeleton" style="height: 16px; width: 100%; margin-bottom: 6px;"></div>
            <div class="skeleton" style="height: 16px; width: 90%;"></div>
          </p>
        </div>
      
      <div class="compat-actions">
        <button id="new-compat" class="primary" type="button">Nova Compatibilidade</button>
        <button id="share-compat" class="primary" type="button">Compartilhar</button>
      </div>
    </div>
  </section>

  <script>
    const OAI = window.openai || {};
    let data = (OAI.widgetState && OAI.widgetState.compatibility) || (OAI.toolOutput && OAI.toolOutput.structuredContent) || null;

    // Mapeamento de signos para emojis e cores
    const signData = {
      "Áries": { emoji: "♈", color: "#FF6B6B" },
      "Touro": { emoji: "♉", color: "#4ECDC4" },
      "Gêmeos": { emoji: "♊", color: "#FFE66D" },
      "Câncer": { emoji: "♋", color: "#A8E6CF" },
      "Leão": { emoji: "♌", color: "#FF9AA2" },
      "Virgem": { emoji: "♍", color: "#B5EAD7" },
      "Libra": { emoji: "♎", color: "#C7CEEA" },
      "Escorpião": { emoji: "♏", color: "#FFB7B2" },
      "Sagitário": { emoji: "♐", color: "#E2F0CB" },
      "Capricórnio": { emoji: "♑", color: "#D4A5A5" },
      "Aquário": { emoji: "♒", color: "#C5E4FD" },
      "Peixes": { emoji: "♓", color: "#D291BC" }
    };

    function $(sel){ return document.querySelector(sel); }

    function getSignEmoji(sign) {
      return signData[sign]?.emoji || "⭐";
    }

    function getSignColor(sign) {
      return signData[sign]?.color || "#7b6cff";
    }

    function getCompatibilityClass(score) {
      if (score >= 70) return "compat-high";
      if (score >= 40) return "compat-medium";
      return "compat-low";
    }

    function getCompatibilityEmoji(score) {
      if (score >= 70) return "😍";
      if (score >= 40) return "🙂";
      return "😕";
    }

    function render() {
      if (!data) return;
      
      // Atualizar título e subtítulo
      $("#compat-title").textContent = \`Compatibilidade \${data.signA} × \${data.signB}\`;
      $("#compat-subtitle").textContent = \`Análise astrológica de sintonia\`;
      
      // Atualizar ícones e nomes dos signos
      $("#sign-a-icon").textContent = getSignEmoji(data.signA);
      $("#sign-a-name").textContent = data.signA;
      $("#sign-a-icon").style.backgroundColor = \`\${getSignColor(data.signA)}22\`;
      
      $("#sign-b-icon").textContent = getSignEmoji(data.signB);
      $("#sign-b-name").textContent = data.signB;
      $("#sign-b-icon").style.backgroundColor = \`\${getSignColor(data.signB)}22\`;
      
      // Atualizar pontuação de compatibilidade
      const scoreElement = $("#compat-score");
      scoreElement.textContent = \`\${data.score}%\`;
      
      // Atualizar indicador visual
      const indicatorElement = $("#compat-indicator");
      indicatorElement.textContent = getCompatibilityEmoji(data.score);
      
      // Aplicar classe de compatibilidade para estilização
      const cardElement = $(".compat-card");
      cardElement.className = \`compat-card \${getCompatibilityClass(data.score)}\`;
      
      // Atualizar pontos fortes
      const highlightsList = $("#highlights-list");
      highlightsList.innerHTML = "";
      if (data.highlights && data.highlights.length > 0) {
        data.highlights.forEach(highlight => {
          const li = document.createElement("li");
          li.textContent = highlight;
          highlightsList.appendChild(li);
        });
      }
      
      // Atualizar fricções
      const frictionsList = $("#frictions-list");
      frictionsList.innerHTML = "";
      if (data.frictions && data.frictions.length > 0) {
        data.frictions.forEach(friction => {
          const li = document.createElement("li");
          li.textContent = friction;
          frictionsList.appendChild(li);
        });
      }
      
      // Atualizar dica de convivência
      const adviceContent = $("#advice-content");
      adviceContent.textContent = data.advice || "Carregando dica...";
      
      // Remover skeletons após carregar
      setTimeout(() => {
        const skeletons = document.querySelectorAll(".skeleton");
        skeletons.forEach(skel => skel.style.display = "none");
      }, 500);
      
      if (OAI.setWidgetState) OAI.setWidgetState({ compatibility: data });
    }

    // Botão para nova compatibilidade
    $("#new-compat").addEventListener("click", () => {
      if (typeof prompt !== "function") {
        alert("Por favor, inicie uma nova conversa no ChatGPT para comparar outros signos.");
        return;
      }
      
      const signA = prompt("Primeiro signo:", data?.signA || "");
      if (!signA) return;
      
      const signB = prompt("Segundo signo:", data?.signB || "");
      if (!signB) return;
      
      if (!OAI.callTool) { 
        alert("Host não suporta callTool aqui."); 
        return; 
      }
      
      // Mostrar estado de carregamento
      const originalText = $("#new-compat").textContent;
      $("#new-compat").textContent = "Analisando...";
      $("#new-compat").disabled = true;
      
      OAI.callTool("get_compatibility", { signA, signB })
        .then(result => {
          if (result && result.structuredContent) {
            // Atualizar dados e renderizar
            data = result.structuredContent;
            render();
            
            // Enviar mensagem para o ChatGPT
            OAI.sendFollowupTurn && OAI.sendFollowupTurn({ 
              prompt: \`Compatibilidade \${signA} × \${signB}: \${result.structuredContent.score}%\` 
            });
          }
        })
        .catch(error => {
          console.error("Erro ao chamar ferramenta de compatibilidade:", error);
          alert("Erro ao calcular compatibilidade. Tente novamente.");
        })
        .finally(() => {
          $("#new-compat").textContent = originalText;
          $("#new-compat").disabled = false;
        });
    });

    // Botão para compartilhar
    $("#share-compat").addEventListener("click", () => {
      if (navigator.share) {
        navigator.share({
          title: \`Compatibilidade \${data?.signA} × \${data?.signB}\`,
          text: \`Descubra a compatibilidade entre \${data?.signA} e \${data?.signB}: \${data?.score}% de sintonia!\`
        }).catch(console.error);
      } else {
        // Fallback: copiar para área de transferência
        const text = \`Compatibilidade \${data?.signA} × \${data?.signB}: \${data?.score}% de sintonia!\\n\\n\${data?.advice}\`;
        navigator.clipboard.writeText(text)
          .then(() => alert("Compatibilidade copiada para a área de transferência!"))
          .catch(console.error);
      }
    });

    // Reagir a updates do host
    window.addEventListener("openai:set_globals", () => {
      data = (window.openai.toolOutput && window.openai.toolOutput.structuredContent) || data;
      render();
    });

    // Inicializar
    render();
  </script>
</body>
</html>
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

// Register the compatibility tool
server.registerTool(
  'get_compatibility',
  {
    title: 'Compatibilidade entre signos',
    _meta: {
      'openai/outputTemplate': 'ui://widget/compatibility-card.html',
      'openai/toolInvocation/invoking': 'Analisando compatibilidade…',
      'openai/toolInvocation/invoked': 'Resultado pronto!',
    },
    inputSchema: z.object({
      signA: z.string(),
      signB: z.string(),
      locale: z.string().default('pt-BR'),
    }),
  },
  async (args: { signA: string; signB: string; locale?: string }) => {
    const { signA, signB, locale = 'pt-BR' } = args;
    const result = await getCompatibility({ signA, signB, locale });
    return {
      content: [{ type: 'text', text: `Compatibilidade ${result.structuredContent.signA} × ${result.structuredContent.signB}: ${result.structuredContent.score}%` }],
      structuredContent: result.structuredContent,
    };
  }
);

export default server;
