"use client";

import { useRouter } from "next/navigation";
import {
    createContext,
    type CSSProperties,
    type ReactNode,
    type RefCallback,
    Suspense,
    useCallback,
    useContext,
    useRef,
    useState,
} from "react";

import { SessionSidebar } from "@/components/research/session-sidebar";
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
    useSidebar,
} from "@/components/shacn/sidebar";
import {
    createDeepResearchStore,
    DeepResearchStoreContext,
} from "@/store/deep-research";

const TopicInputContext =
    createContext<RefCallback<HTMLTextAreaElement> | null>(null);

export function useTopicInputRef() {
    return useContext(TopicInputContext);
}

function WorkspaceContent({ children }: { children: ReactNode }) {
    const { isMobile, open, setOpenMobile } = useSidebar();
    const router = useRouter();
    const topicInput = useRef<HTMLTextAreaElement | null>(null);
    const focusTopicOnMount = useRef(false);

    const assignTopicInput = useCallback(
        (input: HTMLTextAreaElement | null) => {
            topicInput.current = input;
            if (input && focusTopicOnMount.current) {
                focusTopicOnMount.current = false;
                requestAnimationFrame(() => input.focus());
            }
        },
        [],
    );

    function startResearch() {
        setOpenMobile(false);
        if (topicInput.current) {
            requestAnimationFrame(() => topicInput.current?.focus());
            return;
        }
        focusTopicOnMount.current = true;
        router.push("/");
    }

    return (
        <>
            <Suspense fallback={null}>
                <SessionSidebar onNewSession={startResearch} />
            </Suspense>
            <SidebarInset className="h-dvh min-w-0 overflow-hidden">
                <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/60 px-4 sm:px-6">
                    {(isMobile || !open) && (
                        <SidebarTrigger
                            aria-label="展开侧边栏"
                            title="展开侧边栏"
                            aria-expanded={false}
                            className="border-border bg-background"
                        />
                    )}
                    <span className="text-sm font-medium text-muted-foreground">
                        研究工作区
                    </span>
                </header>
                <TopicInputContext value={assignTopicInput}>
                    {children}
                </TopicInputContext>
            </SidebarInset>
        </>
    );
}

export function Workspace({ children }: { children: ReactNode }) {
    const [store] = useState(createDeepResearchStore);

    return (
        <SidebarProvider
            style={{ "--sidebar-width": "18rem" } as CSSProperties}
            className="bg-[#f9faf7] [--sidebar:#f1f5f1] [--sidebar-border:#dde6de] dark:bg-[#111714] dark:[--sidebar:#17221f] dark:[--sidebar-border:#273a33]"
        >
            <DeepResearchStoreContext value={store}>
                <WorkspaceContent>{children}</WorkspaceContent>
            </DeepResearchStoreContext>
        </SidebarProvider>
    );
}
