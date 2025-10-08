import OpenAI from "openai";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const schema = JSON.parse(readFileSync(resolve(__dirname, "../schemas/horoscope.schema.json"), "utf-8"));
export async function getDailyHoroscope(input) {
    try {
        const { sign, locale = process.env.ASTROFLOW_DEFAULT_LOCALE || "pt-BR", style = process.env.ASTROFLOW_DEFAULT_STYLE || "mistico" } = input;
        // Validate input
        if (!sign) {
            throw new Error("Sign parameter is required for getDailyHoroscope");
        }
        const sys = `Você é um redator de horóscopos. Tom ${style}. Sempre em tom positivo, prático e responsável. Não dê conselhos médicos/financeiros.`;
        const user = `Crie o horóscopo de hoje para ${sign} e responda no esquema solicitado.`;
        const resp = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "system", content: sys }, { role: "user", content: user }],
            response_format: {
                type: "json_schema",
                json_schema: { name: "HoroscopeResponse", schema, strict: true }
            },
            temperature: 0.7
        });
        const json = resp.choices[0].message.content;
        if (!json) {
            throw new Error("No response from OpenAI API for getDailyHoroscope");
        }
        let data;
        try {
            data = JSON.parse(json);
        }
        catch (parseError) {
            console.error("Failed to parse JSON response:", json);
            throw new Error("Resposta não atendeu ao schema JSON. Verifique prompts/limites.");
        }
        // Validate required fields in response
        if (!data.sign) {
            data.sign = sign;
        }
        if (!data.date) {
            data.date = new Date().toISOString().split('T')[0]; // Use today's date if not provided
        }
        return {
            structuredContent: data,
            content: [{ type: "text", text: `Horóscopo gerado para ${data.sign} em ${data.date}.` }]
        };
    }
    catch (error) {
        console.error(`Error in getDailyHoroscope for sign ${input.sign}:`, error);
        // Don't expose internal error details to the client in production
        if (process.env.NODE_ENV === 'production') {
            throw new Error("Failed to generate horoscope");
        }
        else {
            throw error;
        }
    }
}
