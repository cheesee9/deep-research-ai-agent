import type { Ref, SubmitEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type UserInputProps = {
  inputRef?: Ref<HTMLInputElement>;
  onSubmit: (title: string) => void;
};

export function UserInput({ inputRef, onSubmit }: UserInputProps) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const topic = new FormData(event.currentTarget).get("topic");
    if (typeof topic !== "string") return;

    const title = topic.trim();
    if (title) onSubmit(title);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-center gap-2 rounded-xl border bg-background p-2 shadow-xs sm:flex-nowrap"
    >
      <Input
        ref={inputRef}
        name="topic"
        aria-label="研究主题"
        placeholder="输入研究主题"
        maxLength={120}
        required
        className="h-10 min-w-0 flex-1 border-transparent bg-transparent shadow-none dark:bg-transparent"
      />
      <Button
        type="submit"
        className="h-10 bg-emerald-900 px-3.5 text-white hover:bg-emerald-800 dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200"
      >
        创建会话
      </Button>
    </form>
  );
}
