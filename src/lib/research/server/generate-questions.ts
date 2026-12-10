import "server-only";

import { generateText, Output } from "ai";

import { researchModels } from "@/lib/ai/models";
import { generateQuestionsPrompt } from "@/lib/ai/prompts";
import { researchQuestionsSchema } from "@/lib/research/schemas";

export async function generateQuestions(
    topic: string,
    abortSignal: AbortSignal,
) {
    const { output } = await generateText({
        model: researchModels.questions,
        system: generateQuestionsPrompt,
        prompt: topic,
        output: Output.object({ schema: researchQuestionsSchema }),
        maxOutputTokens: 500,
        abortSignal,
    });

    return output;
}
