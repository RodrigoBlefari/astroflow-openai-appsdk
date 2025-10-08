import OpenAI from "openai";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const schema = JSON.parse(readFileSync(resolve(__dirname, "../schemas/compatibility.schema.json"), "utf-8"));
export async function getCompatibility(input) {
    try {
        const { signA, signB, locale = process.env.ASTROFLOW_DEFAULT_LOCALE || "pt-BR" } = input;
        // Validate input
        if (!signA || !signB) {
            throw new Error("Both signA and signB parameters are required for getCompatibility");
        }
        const sys = `Você escreve análises de compatibilidade entre signos. Seja equilibrado: pontos fortes, fricções e conselho prático final. Evite determinismo.`;
        const user = `Calcule a compatibilidade de ${signA} e ${signB}. Preencha todos os campos do schema.`;
        const resp = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "system", content: sys }, { role: "user", content: user }],
            response_format: {
                type: "json_schema",
                json_schema: { name: "CompatibilityResponse", schema, strict: true }
            },
            temperature: 0.7
        });
        const json = resp.choices[0].message.content;
        if (!json) {
            throw new Error("No response from OpenAI API for getCompatibility");
        }
        let data;
        try {
            data = JSON.parse(json);
        }
        catch (parseError) {
            console.error("Failed to parse JSON response:", json);
            throw new Error("Resposta não atendeu ao schema JSON. Verifique prompts/limites.");
        }
        // Validate response fields
        if (!data.signA)
            data.signA = signA;
        if (!data.signB)
            data.signB = signB;
        return {
            structuredContent: data,
            content: [{ type: "text", text: `Compatibilidade ${data.signA} × ${data.signB}: ${data.score}%` }]
        };
    }
    catch (error) {
        console.error(`Error in getCompatibility for ${input.signA} and ${input.signB}:`, error);
        // Don't expose internal error details to the client in production
        if (process.env.NODE_ENV === 'production') {
            throw new Error("Failed to calculate compatibility");
        }
        else {
            throw error;
        }
    }
}
