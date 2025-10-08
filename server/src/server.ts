/**
 * Server para registrar e testar as tools localmente no Apps SDK da OpenAI.
 * Este arquivo exporta as funções que você registrará como tools no seu servidor MCP do Apps SDK.
 * Para debug rápido, há um stub de CLI: `node dist/server.js Aries` (gera horóscopo do dia).
 */
import "dotenv/config";
import { getDailyHoroscope } from "./tools/horoscope.js";
import { getCompatibility } from "./tools/compatibility.js";

// Definindo os tipos para as ferramentas
export type DailyHoroscopeInput = {
 sign: string;
 locale?: string;
  style?: "mistico" | "cetico";
};

export type CompatibilityInput = {
  signA: string;
  signB: string;
  locale?: string;
};

export const tools = {
  get_daily_horoscope: getDailyHoroscope,
  get_compatibility: getCompatibility,
};

// --- Stub CLI para dev rápido ---
async function main() {
  const arg = process.argv[2];
  if (!arg) {
    console.log("Uso: node dist/server.js Aries | ou: node dist/server.js Aries,Leao (compatibilidade)");
    return;
  }
  if (arg.includes(",")) {
    const [a, b] = arg.split(",").map((s) => s.trim());
    const resp = await getCompatibility({ signA: a, signB: b });
    console.log(JSON.stringify(resp.structuredContent, null, 2));
  } else {
    const resp = await getDailyHoroscope({ sign: arg });
    console.log(JSON.stringify(resp.structuredContent, null, 2));
  }
}

if (process.argv[1] && process.argv[1].endsWith("server.js") && !process.argv[1].includes("mcp-server")) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
