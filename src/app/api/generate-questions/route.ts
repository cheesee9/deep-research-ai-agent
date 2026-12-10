import {
    generateQuestionsRequestSchema,
    maxResearchTopicLength,
} from "@/lib/research/schemas";
import { generateQuestions } from "@/lib/research/server/generate-questions";

export async function POST(request: Request) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = generateQuestionsRequestSchema.safeParse(body);

    if (!parsed.success) {
        return Response.json(
            {
                error: `请输入 1 到 ${maxResearchTopicLength} 个字符的研究主题。`,
            },
            { status: 400 },
        );
    }

    try {
        const questions = await generateQuestions(
            parsed.data.topic,
            request.signal,
        );
        return Response.json(questions);
    } catch (error) {
        if (!request.signal.aborted) {
            console.error(
                "生成澄清问题失败",
                error instanceof Error ? error.name : "UnknownError",
            );
        }
        return Response.json(
            { error: "暂时无法生成澄清问题，请稍后重试。" },
            { status: 502 },
        );
    }
}
