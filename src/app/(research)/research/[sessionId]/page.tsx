"use client";

import Link from "next/link";
import { Suspense, use, useEffect } from "react";

import { ClarificationForm } from "@/components/research/clarification-form";
import { useResearchHistory } from "@/lib/research/history.client";
import { researchQuestionsSchema } from "@/lib/research/schemas";
import { useDeepResearchStore } from "@/store/deep-research";

type SessionPageProps = { params: Promise<{ sessionId: string }> };

function SessionContent({ params }: SessionPageProps) {
    const { sessionId } = use(params);
    const history = useResearchHistory();
    const session = history?.find((entry) => entry.id === sessionId);
    const topic = useDeepResearchStore((state) =>
        state.sessionId === sessionId ? state.topic : null,
    );
    const questions = useDeepResearchStore((state) => state.questions);
    const setSession = useDeepResearchStore((state) => state.setSession);
    const resetDraft = useDeepResearchStore((state) => state.resetDraft);

    useEffect(() => {
        if (history === null) return;
        if (!session) {
            resetDraft();
            return;
        }

        const questions =
            researchQuestionsSchema.safeParse(session).data?.questions ?? [];
        setSession(session.id, session.title, questions);
    }, [history, session, setSession, resetDraft]);

    if (history === null) return null;

    if (!session) {
        return (
            <>
                <h1 className="text-2xl font-semibold">找不到这个研究会话</h1>
                <Link href="/" className="mt-3 inline-block text-sm underline">
                    新建会话
                </Link>
            </>
        );
    }

    if (topic === null) return null;

    return (
        <>
            <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere sm:text-3xl">
                {topic}
            </h1>
            {questions.length > 0 && (
                <ClarificationForm
                    key={sessionId}
                    topic={topic}
                    questions={questions}
                />
            )}
        </>
    );
}

export default function ResearchSessionPage(props: SessionPageProps) {
    return (
        <Suspense fallback={null}>
            <SessionContent {...props} />
        </Suspense>
    );
}
