import { z } from "zod";

export const maxResearchTopicLength = 120;

export const researchTopicSchema = z
    .string()
    .trim()
    .min(1)
    .max(maxResearchTopicLength);

export const generateQuestionsRequestSchema = z.object({
    topic: researchTopicSchema,
});

export const researchQuestionsSchema = z.object({
    questions: z.array(z.string().trim().min(1)).min(2).max(4),
});
