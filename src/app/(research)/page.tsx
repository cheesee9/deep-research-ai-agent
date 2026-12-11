import { TopicForm } from "@/components/research/topic-form";

export default function ResearchHome() {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-muted/30">
      <section className="mx-auto grid min-h-full w-full max-w-3xl content-center px-4 py-8 sm:px-8 sm:pb-20">
        <div className="mb-7 space-y-3 text-center sm:mb-9">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            开始一项研究
          </h1>
        </div>
        <TopicForm />
      </section>
    </div>
  );
}
