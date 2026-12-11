"use client";

import {
    ArrowUpIcon,
    CheckIcon,
    GlobeIcon,
    ImageIcon,
    LoaderCircleIcon,
    PaperclipIcon,
    PlusIcon,
    TelescopeIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
    type SubmitEvent,
    useCallback,
    useEffect,
    useRef,
    useState,
    useTransition,
} from "react";

import { useTopicInputRef } from "@/components/research/workspace";
import { Button } from "@/components/shacn/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/shacn/dropdown-menu";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupTextarea,
} from "@/components/shacn/input-group";
import { createLocalResearchSession } from "@/lib/research/history.client";
import {
    maxResearchTopicLength,
    researchQuestionsSchema,
    researchTopicSchema,
} from "@/lib/research/schemas";
import { useDeepResearchStore } from "@/store/deep-research";

export function TopicForm() {
    const router = useRouter();
    const assignTopicInput = useTopicInputRef();
    const topicInput = useRef<HTMLTextAreaElement>(null);
    const inputRef = useCallback(
        (input: HTMLTextAreaElement | null) => {
            topicInput.current = input;
            assignTopicInput?.(input);
        },
        [assignTopicInput],
    );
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
        <form onSubmit={handleSubmit} aria-busy={isBusy}>
            <InputGroup className="rounded-2xl bg-background shadow-sm">
                <InputGroupTextarea
                    ref={inputRef}
                    name="topic"
                    value={topic}
                    onChange={(event) => setTopic(event.target.value)}
                    onKeyDown={(event) => {
                        if (
                            event.key !== "Enter" ||
                            event.shiftKey ||
                            event.nativeEvent.isComposing ||
                            event.keyCode === 229
                        ) {
                            return;
                        }

                        event.preventDefault();
                        event.currentTarget.form?.requestSubmit();
                    }}
                    aria-label="研究主题"
                    placeholder="输入你想深入研究的主题…"
                    maxLength={maxResearchTopicLength}
                    required
                    disabled={isBusy}
                    className="max-h-48 min-h-20 px-4 pt-4 md:text-base"
                />
                <InputGroupAddon
                    align="block-end"
                    className="justify-between px-3 pb-3"
                >
                    <div className="flex min-w-0 items-center gap-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                aria-label="研究工具"
                                render={
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon-lg"
                                        className="rounded-full"
                                        disabled={isBusy}
                                    />
                                }
                            >
                                <PlusIcon />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                side="top"
                                sideOffset={8}
                                className="min-w-48"
                                finalFocus={topicInput}
                            >
                                <DropdownMenuItem disabled>
                                    <PaperclipIcon />
                                    添加照片和文件
                                </DropdownMenuItem>
                                <DropdownMenuItem disabled>
                                    <ImageIcon />
                                    生成图片
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <TelescopeIcon />
                                    Deep Research
                                    <CheckIcon className="ml-auto" />
                                </DropdownMenuItem>
                                <DropdownMenuItem disabled>
                                    <GlobeIcon />
                                    网页搜索
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                            <TelescopeIcon
                                className="size-3.5 shrink-0"
                                aria-hidden="true"
                            />
                            <span className="truncate">Deep Research</span>
                        </span>
                    </div>
                    <Button
                        type="submit"
                        size="icon-lg"
                        disabled={isBusy}
                        aria-label="发送研究主题"
                        className="rounded-full bg-emerald-900 text-white hover:bg-emerald-800 dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200"
                    >
                        {isBusy ? (
                            <LoaderCircleIcon className="animate-spin" />
                        ) : (
                            <ArrowUpIcon />
                        )}
                    </Button>
                </InputGroupAddon>
            </InputGroup>
            {isBusy && (
                <p
                    role="status"
                    className="mt-3 px-1 text-sm text-muted-foreground"
                >
                    正在生成澄清问题…
                </p>
            )}
            {error && (
                <p role="alert" className="mt-3 px-1 text-sm text-destructive">
                    {error}
                </p>
            )}
        </form>
    );
}
