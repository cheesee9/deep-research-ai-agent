"use client";

import { TelescopeIcon } from "lucide-react";
import Link from "next/link";
import { Suspense, use, useEffect } from "react";

import { ClarificationForm } from "@/components/research/clarification-form";
import { Bubble, BubbleContent } from "@/components/shacn/bubble";
import {
    Message,
    MessageAvatar,
    MessageContent,
    MessageHeader,
} from "@/components/shacn/message";
import {
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerProvider,
    MessageScrollerViewport,
} from "@/components/shacn/message-scroller";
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
            <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-8">
                <h1 className="text-2xl font-semibold">找不到这个研究会话</h1>
                <Link href="/" className="mt-3 inline-block text-sm underline">
                    新建会话
                </Link>
            </div>
        );
    }

    if (topic === null) return null;

    return (
        <MessageScrollerProvider
            key={sessionId}
            autoScroll
            defaultScrollPosition="start"
        >
            <MessageScroller className="min-h-0 flex-1">
                <MessageScrollerViewport aria-label="研究会话消息">
                    <MessageScrollerContent className="mx-auto w-full max-w-3xl gap-8 px-4 pt-8 pb-16 sm:px-8 sm:pt-12">
                        <MessageScrollerItem messageId="topic" scrollAnchor>
                            <Message align="end">
                                <MessageContent>
                                    <Bubble
                                        align="end"
                                        variant="muted"
                                        className="max-w-[90%] sm:max-w-[80%]"
                                    >
                                        <BubbleContent className="px-4 py-3">
                                            <h1 className="font-medium whitespace-pre-wrap">
                                                {topic}
                                            </h1>
                                        </BubbleContent>
                                    </Bubble>
                                </MessageContent>
                            </Message>
                        </MessageScrollerItem>
                        {questions.length > 0 && (
                            <MessageScrollerItem messageId="clarification">
                                <Message>
                                    <MessageAvatar className="size-8 self-start bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                                        <TelescopeIcon
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </MessageAvatar>
                                    <MessageContent>
                                        <MessageHeader className="min-h-8 px-0 text-sm text-foreground">
                                            Deep Research
                                        </MessageHeader>
                                        <ClarificationForm
                                            topic={topic}
                                            questions={questions}
                                        />
                                    </MessageContent>
                                </Message>
                            </MessageScrollerItem>
                        )}
                    </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton aria-label="滚动到底部" />
            </MessageScroller>
        </MessageScrollerProvider>
    );
}

export default function ResearchSessionPage(props: SessionPageProps) {
    return (
        <Suspense fallback={null}>
            <SessionContent {...props} />
        </Suspense>
    );
}
