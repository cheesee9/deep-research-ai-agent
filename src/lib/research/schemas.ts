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

const clarificationQuestionSchema = z.string().trim().min(1);
const minClarificationQuestions = 2;
const maxClarificationQuestions = 4;

export const researchClarificationAnswerSchema = z
    .string()
    .trim()
    .min(1, "请输入回答。");

export const researchQuestionsSchema = z.object({
    questions: z
        .array(clarificationQuestionSchema)
        .min(minClarificationQuestions)
        .max(maxClarificationQuestions),
});

export const researchClarificationsSchema = z.object({
    topic: researchTopicSchema,
    clarifications: z
        .array(
            z.object({
                question: clarificationQuestionSchema,
                answer: researchClarificationAnswerSchema,
            }),
        )
        .min(minClarificationQuestions)
        .max(maxClarificationQuestions),
});
