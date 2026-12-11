"use client";

import { type SubmitEvent, useId, useRef, useState } from "react";

import { Button } from "@/components/shacn/button";
import { Label } from "@/components/shacn/label";
import { Progress } from "@/components/shacn/progress";
import { Textarea } from "@/components/shacn/textarea";
import {
    researchClarificationAnswerSchema,
    researchClarificationsSchema,
} from "@/lib/research/schemas";

type ClarificationFormProps = {
    topic: string;
    questions: readonly string[];
};

type Feedback =
    | { type: "answer-error"; message: string }
    | { type: "form-error" }
    | { type: "success" };

export function ClarificationForm({
    topic,
    questions,
}: ClarificationFormProps) {
    const formId = useId();
    const answerId = `${formId}-answer`;
    const answerRef = useRef<HTMLTextAreaElement>(null);
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState(() => questions.map(() => ""));
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const answer = answers[step] ?? "";
    const answerError =
        feedback?.type === "answer-error" ? feedback.message : undefined;
    const isLastStep = step === questions.length - 1;

    function goToStep(nextStep: number) {
        setStep(nextStep);
        setFeedback(null);
        requestAnimationFrame(() => answerRef.current?.focus());
    }

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        const parsedAnswer =
            researchClarificationAnswerSchema.safeParse(answer);
        if (!parsedAnswer.success) {
            setFeedback({
                type: "answer-error",
                message: parsedAnswer.error.issues[0].message,
            });
            answerRef.current?.focus();
            return;
        }

        if (!isLastStep) {
            goToStep(step + 1);
            return;
        }

        const result = researchClarificationsSchema.safeParse({
            topic,
            clarifications: questions.map((question, index) => ({
                question,
                answer: answers[index],
            })),
        });

        if (!result.success) {
            setFeedback({ type: "form-error" });
            return;
        }

        setAnswers(result.data.clarifications.map(({ answer }) => answer));
        setFeedback({ type: "success" });
    }

    return (
        <form
            aria-labelledby={`${formId}-title`}
            noValidate
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border bg-background px-4 py-4 sm:px-5"
        >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id={`${formId}-title`} className="text-base font-semibold">
                    澄清问题
                </h2>
                <p aria-live="polite" className="text-sm text-muted-foreground">
                    第 {step + 1} 步，共 {questions.length} 步
                </p>
            </div>
            <Progress
                aria-label="澄清问题进度"
                value={step + 1}
                max={questions.length}
            />
            <div className="space-y-2">
                <Label
                    htmlFor={answerId}
                    className="block leading-relaxed wrap-anywhere"
                >
                    {questions[step]}
                </Label>
                <Textarea
                    ref={answerRef}
                    id={answerId}
                    value={answer}
                    onChange={(event) => {
                        const { value } = event.currentTarget;
                        setAnswers((current) =>
                            current.map((item, index) =>
                                index === step ? value : item,
                            ),
                        );
                        setFeedback(null);
                    }}
                    required
                    aria-invalid={answerError ? true : undefined}
                    aria-describedby={
                        answerError ? `${answerId}-error` : undefined
                    }
                />
                {answerError && (
                    <p
                        id={`${answerId}-error`}
                        role="alert"
                        className="text-sm text-destructive"
                    >
                        {answerError}
                    </p>
                )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <Button
                    type="button"
                    variant="outline"
                    disabled={step === 0}
                    onClick={() => goToStep(step - 1)}
                >
                    上一步
                </Button>
                <Button type="submit">
                    {isLastStep ? "提交回答" : "下一步"}
                </Button>
                {feedback?.type === "success" && (
                    <p role="status" className="text-sm text-muted-foreground">
                        回答已通过校验。
                    </p>
                )}
                {feedback?.type === "form-error" && (
                    <p role="alert" className="text-sm text-destructive">
                        请检查澄清问答后重新提交。
                    </p>
                )}
            </div>
        </form>
    );
}
