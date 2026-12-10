"use client";

import Link from "next/link";
import { Suspense, use } from "react";

import { useResearchHistory } from "@/lib/research/history.client";
import { researchQuestionsSchema } from "@/lib/research/schemas";

type SessionPageProps = { params: Promise<{ sessionId: string }> };

function SessionContent({ params }: SessionPageProps) {
    const { sessionId } = use(params);
    const history = useResearchHistory();
    if (history === null) return null;

    const session = history.find((entry) => entry.id === sessionId);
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

    const questions =
        researchQuestionsSchema.safeParse(session).data?.questions;

    return (
        <>
            <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere sm:text-3xl">
                {session.title}
            </h1>
            {questions && (
                <section className="mt-6 rounded-xl border bg-background px-5 py-4">
                    <h2 className="text-base font-semibold">澄清问题</h2>
                    <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed wrap-anywhere">
                        {questions.map((question, index) => (
                            <li key={`${index}-${question}`}>{question}</li>
                        ))}
                    </ol>
                </section>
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
