"use client";

import { useRouter } from "next/navigation";
import {
    type SubmitEvent,
    useEffect,
    useRef,
    useState,
    useTransition,
} from "react";

import { useTopicInputRef } from "@/components/research/workspace";
import { Button } from "@/components/shacn/button";
import { Input } from "@/components/shacn/input";
import { createLocalResearchSession } from "@/lib/research/history.client";
import {
    maxResearchTopicLength,
    researchQuestionsSchema,
    researchTopicSchema,
} from "@/lib/research/schemas";
import { useDeepResearchStore } from "@/store/deep-research";

export function TopicForm() {
    const router = useRouter();
    const inputRef = useTopicInputRef();
    const topic = useDeepResearchStore((state) =>
        state.sessionId === null ? state.topic : "",
    );
    const setTopic = useDeepResearchStore((state) => state.setTopic);
    const setSession = useDeepResearchStore((state) => state.setSession);
    const resetDraft = useDeepResearchStore((state) => state.resetDraft);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isNavigating, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const pendingRequest = useRef<AbortController | null>(null);
    const isBusy = isSubmitting || isNavigating;

    useEffect(() => {
        resetDraft();
        return () => pendingRequest.current?.abort();
    }, [resetDraft]);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pendingRequest.current || isNavigating) return;

        const parsedTopic = researchTopicSchema.safeParse(topic);
        if (!parsedTopic.success) {
            setError(
                `请输入 1 到 ${maxResearchTopicLength} 个字符的研究主题。`,
            );
            return;
        }

        const controller = new AbortController();
        pendingRequest.current = controller;
        setIsSubmitting(true);
        setError(null);

        try {
            const response = await fetch("/api/generate-questions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ topic: parsedTopic.data }),
                signal: controller.signal,
            });
            if (!response.ok) throw new Error("生成澄清问题失败");

            const { questions } = researchQuestionsSchema.parse(
                await response.json(),
            );
            if (controller.signal.aborted) return;

            const session = createLocalResearchSession(
                parsedTopic.data,
                questions,
            );
            setSession(session.id, session.title, session.questions);
            startTransition(() => router.push(`/research/${session.id}`));
        } catch {
            if (!controller.signal.aborted)
                setError("暂时无法生成澄清问题，请重试。");
        } finally {
            pendingRequest.current = null;
            if (!controller.signal.aborted) setIsSubmitting(false);
        }
    }

    return (
        <>
            <form
                onSubmit={handleSubmit}
                aria-busy={isBusy}
                className="flex flex-wrap items-center gap-2 rounded-xl border bg-background p-2 shadow-xs sm:flex-nowrap"
            >
                <Input
                    ref={inputRef}
                    name="topic"
                    value={topic}
                    onChange={(event) => setTopic(event.target.value)}
                    aria-label="研究主题"
                    placeholder="输入研究主题"
                    maxLength={maxResearchTopicLength}
                    required
                    disabled={isBusy}
                    className="h-10 min-w-0 flex-1 border-transparent bg-transparent shadow-none dark:bg-transparent"
                />
                <Button
                    type="submit"
                    disabled={isBusy}
                    className="h-10 bg-emerald-900 px-3.5 text-white hover:bg-emerald-800 dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200"
                >
                    {isBusy ? "生成问题中…" : "创建会话"}
                </Button>
            </form>
            {error && (
                <p role="alert" className="mt-3 text-sm text-destructive">
                    {error}
                </p>
            )}
        </>
    );
}
