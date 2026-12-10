import { TopicForm } from "@/components/research/topic-form";

export default function ResearchHome() {
    return (
        <>
            <h1 className="mb-5 text-2xl font-semibold tracking-tight sm:text-3xl">
                开始一项研究
            </h1>
            <TopicForm />
        </>
    );
}
