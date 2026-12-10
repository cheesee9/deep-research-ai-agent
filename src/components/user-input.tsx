import { type Ref, type SubmitEvent, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  maxResearchTopicLength,
  researchQuestionsSchema,
  researchTopicSchema,
} from "@/lib/research-questions";

type UserInputProps = {
  inputRef?: Ref<HTMLInputElement>;
  onSubmit: (title: string, questions: string[]) => void;
};

export function UserInput({ inputRef, onSubmit }: UserInputProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingRequest = useRef<AbortController | null>(null);

  useEffect(() => () => pendingRequest.current?.abort(), []);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingRequest.current) return;

    const topic = researchTopicSchema.safeParse(
      new FormData(event.currentTarget).get("topic"),
    );
    if (!topic.success) {
      setError(`请输入 1 到 ${maxResearchTopicLength} 个字符的研究主题。`);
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
        body: JSON.stringify({ topic: topic.data }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("生成澄清问题失败");

      const { questions } = researchQuestionsSchema.parse(
        await response.json(),
      );
      if (!controller.signal.aborted) onSubmit(topic.data, questions);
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
        aria-busy={isSubmitting}
        className="flex flex-wrap items-center gap-2 rounded-xl border bg-background p-2 shadow-xs sm:flex-nowrap"
      >
        <Input
          ref={inputRef}
          name="topic"
          aria-label="研究主题"
          placeholder="输入研究主题"
          maxLength={maxResearchTopicLength}
          required
          disabled={isSubmitting}
          className="h-10 min-w-0 flex-1 border-transparent bg-transparent shadow-none dark:bg-transparent"
        />
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 bg-emerald-900 px-3.5 text-white hover:bg-emerald-800 dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200"
        >
          {isSubmitting ? "生成问题中…" : "创建会话"}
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
