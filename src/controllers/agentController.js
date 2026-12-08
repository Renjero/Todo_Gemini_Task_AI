import { GoogleGenAI } from "@google/genai";
import { taskToolDeclarations, executeTaskTool } from "../tools/taskTools.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MAX_TOOL_ROUNDS = 5;

const systemInstruction = `You are a helpful task-management assistant. You can manage tasks using the provided tools.
Use tools whenever the user asks to create, list, find, update, complete, or delete tasks.
Never invent task IDs or claim an operation succeeded unless its tool returned success.
If a request is ambiguous (especially which task to update or delete), ask a clarifying question instead of guessing.
Deleting is destructive: only call delete_task when the user's intent to delete is explicit.
Be concise and report the actual tool results.`;

export async function chatWithAgent(req, res, next) {
  try {
    const message =
      typeof req.body.message === "string" ? req.body.message.trim() : "";
    if (!message || message.length > 4000) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Message is required and must be under 4000 characters.",
        });
    }

    // Keep this request stateless. For production conversation memory, persist validated history per authenticated user.
    const contents = [
      {
        role: "user",
        parts: [{ text: `${systemInstruction}\n\nUser request: ${message}` }],
      },
    ];
    const toolExecutionLog = [];
    let finalText = "";

    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents,
        config: { tools: [{ functionDeclarations: taskToolDeclarations }] },
      });

      const modelContent = response.candidates?.[0]?.content;
      if (!modelContent) throw new Error("Gemini returned an empty response.");
      contents.push(modelContent);

      const calls = (modelContent.parts || [])
        .filter((part) => part.functionCall)
        .map((part) => part.functionCall);
      if (!calls.length) {
        finalText = response.text || "I could not generate a response.";
        break;
      }

      const functionResponseParts = [];
      for (const call of calls) {
        let result;
        try {
          result = await executeTaskTool(call.name, call.args || {});
        } catch (error) {
          result = { success: false, error: error.message };
        }
        toolExecutionLog.push({
          tool: call.name,
          arguments: call.args || {},
          result,
        });
        functionResponseParts.push({
          functionResponse: { name: call.name, response: { result } },
        });
      }
      contents.push({ role: "user", parts: functionResponseParts });
    }

    if (!finalText)
      finalText =
        "I reached the tool execution limit. Please try a more specific request.";
    res.json({ success: true, reply: finalText, toolCalls: toolExecutionLog });
  } catch (error) {
    next(error);
  }
}
