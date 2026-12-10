// MCP server do code_connect (stdio). Uma tool: auditar_componentes.
// REGRA DE OURO: nunca use console.log aqui (stdout é o cano do protocolo). Logs: console.error.

import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";
import { NIVEIS, RAIZ, auditar } from "./ferramentas.mjs";

const server = new McpServer({ name: "code-connect-componentes", version: "0.2.0" });

server.registerTool(
  "auditar_componentes",
  {
    description:
      "Confere as regras de componentes do frontend (apps/web) do code_connect: quais componentes " +
      "NÃO têm arquivo de teste e quais violam o atomic design (importam de um nível acima). " +
      "Somente leitura, sempre na pasta fixa de componentes. Devolve só nome, nível, se tem teste " +
      "e a lista de imports proibidos. Use quando pedirem para revisar, checar ou auditar componentes.",
    // Trava 2: schema estrito. Campo extra (ex.: "caminho") é recusado; nivel só aceita 4 valores.
    inputSchema: z.strictObject({
      nivel: z
        .enum(NIVEIS)
        .optional()
        .describe("Nível do atomic design a auditar. Omita para auditar todos."),
      apenas_problemas: z
        .boolean()
        .optional()
        .describe("true para listar só componentes sem teste ou com import proibido."),
    }),
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  async ({ nivel, apenas_problemas }) => {
    console.error(`auditar_componentes nivel=${nivel ?? "todos"} apenas_problemas=${apenas_problemas ?? false}`);
    const resultado = await auditar(RAIZ, nivel, apenas_problemas ?? false);
    return { content: [{ type: "text", text: JSON.stringify(resultado, null, 2) }] };
  },
);

await server.connect(new StdioServerTransport());
console.error("code-connect-componentes no ar (stdio).");
