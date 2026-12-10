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

const TopicInputContext = createContext<RefCallback<HTMLInputElement> | null>(
    null,
);

export function useTopicInputRef() {
    return useContext(TopicInputContext);
}

function WorkspaceContent({ children }: { children: ReactNode }) {
    const { isMobile, open, setOpenMobile } = useSidebar();
    const router = useRouter();
    const topicInput = useRef<HTMLInputElement | null>(null);
    const focusTopicOnMount = useRef(false);

    const assignTopicInput = useCallback((input: HTMLInputElement | null) => {
        topicInput.current = input;
        if (input && focusTopicOnMount.current) {
            focusTopicOnMount.current = false;
            requestAnimationFrame(() => input.focus());
        }
    }, []);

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
            <SidebarInset className="min-w-0 bg-transparent">
                <div className="flex h-16 items-center px-4">
                    {(isMobile || !open) && (
                        <SidebarTrigger
                            aria-label="展开侧边栏"
                            title="展开侧边栏"
                            aria-expanded={false}
                            className="border-border bg-background"
                        />
                    )}
                </div>
                <div className="flex flex-1 items-start justify-center px-6 pb-16 pt-[min(19vh,11rem)] sm:px-10">
                    <section className="w-full max-w-lg">
                        <TopicInputContext value={assignTopicInput}>
                            {children}
                        </TopicInputContext>
                    </section>
                </div>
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
