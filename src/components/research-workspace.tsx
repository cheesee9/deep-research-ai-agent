"use client";

import { MessageSquare, Search, SquarePen, Telescope } from "lucide-react";
import { useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
    useSidebar,
} from "@/components/ui/sidebar";

type Conversation = { id: string; title: string };

const historyKey = "deepresearch:conversations";
const emptyHistory = "[]";
const historyListeners = new Set<() => void>();
let unsavedHistory: string | undefined;

function subscribeToHistory(listener: () => void) {
    historyListeners.add(listener);

    function handleStorage(event: StorageEvent) {
        if (event.key === historyKey || event.key === null) listener();
    }

    window.addEventListener("storage", handleStorage);
    return () => {
        historyListeners.delete(listener);
        window.removeEventListener("storage", handleStorage);
    };
}

function readHistory() {
    try {
        return unsavedHistory ?? window.localStorage.getItem(historyKey) ?? emptyHistory;
    } catch {
        return unsavedHistory ?? emptyHistory;
    }
}

function parseHistory(snapshot: string): Conversation[] {
    try {
        const history: unknown = JSON.parse(snapshot);
        if (!Array.isArray(history)) return [];

        return history.filter(
            (entry): entry is Conversation =>
                entry !== null && typeof entry === "object" &&
                typeof entry.id === "string" && typeof entry.title === "string",
        );
    } catch {
        return [];
    }
}

function saveHistory(history: Conversation[]) {
    const snapshot = JSON.stringify(history);
    try {
        window.localStorage.setItem(historyKey, snapshot);
        unsavedHistory = undefined;
    } catch {
        unsavedHistory = snapshot;
    }

    historyListeners.forEach((listener) => listener());
}

function WorkspaceContent() {
    const { isMobile, open, setOpenMobile } = useSidebar();
    const historySnapshot = useSyncExternalStore(subscribeToHistory, readHistory, () => emptyHistory);
    const history = parseHistory(historySnapshot);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const topicInput = useRef<HTMLInputElement>(null);
    const activeConversation = history.find((conversation) => conversation.id === activeId);

    function openConversation(id: string) {
        setActiveId(id);
        setSearchOpen(false);
        setOpenMobile(false);
    }

    function startConversation() {
        setActiveId(null);
        setOpenMobile(false);
        requestAnimationFrame(() => topicInput.current?.focus());
    }

    function createConversation(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const title = topicInput.current?.value.trim();
        if (!title) return;

        const conversation = { id: crypto.randomUUID(), title };
        saveHistory([conversation, ...parseHistory(readHistory())]);
        openConversation(conversation.id);
    }

    return (
        <>
            <Sidebar
                variant="floating"
                collapsible="offcanvas"
                inert={!isMobile && !open}
                className="motion-reduce:transition-none"
            >
                <SidebarHeader className="flex-row items-center gap-2 border-b border-emerald-950/10 px-3 py-3 dark:border-emerald-100/10">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-md bg-emerald-900 text-white dark:bg-emerald-300 dark:text-emerald-950">
                            <Telescope className="size-[18px]" strokeWidth={1.7} />
                        </span>
                        <span className="truncate text-base font-semibold tracking-[-0.04em]">DeepResearch</span>
                    </div>
                    <Button
                        type="button"
                        aria-label="搜索会话"
                        title="搜索会话"
                        variant="ghost"
                        size="icon"
                        className="text-emerald-950/65 hover:bg-emerald-950/8 dark:text-emerald-100/75"
                        onClick={() => {
                            setOpenMobile(false);
                            setSearchOpen(true);
                        }}
                    >
                        <Search aria-hidden="true" />
                    </Button>
                    <SidebarTrigger
                        aria-label="收起侧边栏"
                        title="收起侧边栏"
                        aria-expanded={isMobile || open}
                        className="text-emerald-950/65 hover:bg-emerald-950/8 dark:text-emerald-100/75"
                    />
                </SidebarHeader>
                <SidebarContent className="px-1 pt-2">
                    <SidebarGroup>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton onClick={startConversation} className="hover:bg-emerald-950/8 dark:hover:bg-emerald-100/10">
                                    <SquarePen aria-hidden="true" />
                                    <span>新建会话</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                    <SidebarGroup>
                        <SidebarGroupLabel>最近会话</SidebarGroupLabel>
                        {history.length === 0 ? (
                            <p className="px-2 py-1.5 text-xs text-muted-foreground">暂无会话</p>
                        ) : (
                            <SidebarMenu>
                                {history.map((conversation) => (
                                    <SidebarMenuItem key={conversation.id}>
                                        <SidebarMenuButton
                                            isActive={conversation.id === activeId}
                                            aria-current={conversation.id === activeId ? "true" : undefined}
                                            title={conversation.title}
                                            onClick={() => openConversation(conversation.id)}
                                            className="hover:bg-emerald-950/8 data-active:bg-emerald-900/10 dark:hover:bg-emerald-100/10 dark:data-active:bg-emerald-300/15"
                                        >
                                            <MessageSquare aria-hidden="true" />
                                            <span>{conversation.title}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        )}
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>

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
                        {activeConversation ? (
                            <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere sm:text-3xl">{activeConversation.title}</h1>
                        ) : (
                            <>
                                <h1 className="mb-5 text-2xl font-semibold tracking-tight sm:text-3xl">开始一项研究</h1>
                                <form onSubmit={createConversation} className="flex flex-wrap items-center gap-2 rounded-xl border bg-background p-2 shadow-xs sm:flex-nowrap">
                                    <Input
                                        ref={topicInput}
                                        aria-label="研究主题"
                                        placeholder="输入研究主题"
                                        maxLength={120}
                                        required
                                        className="h-10 min-w-0 flex-1 border-transparent bg-transparent shadow-none dark:bg-transparent"
                                    />
                                    <Button type="submit" className="h-10 bg-emerald-900 px-3.5 text-white hover:bg-emerald-800 dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200">创建会话</Button>
                                </form>
                            </>
                        )}
                    </section>
                </div>
            </SidebarInset>

            <CommandDialog
                open={searchOpen}
                onOpenChange={setSearchOpen}
                title="搜索会话"
                description="输入会话标题中的关键词"
                className="sm:max-w-lg"
            >
                <Command
                    label="搜索会话"
                    filter={(_, query, keywords) =>
                        keywords?.[0]?.toLowerCase().includes(query.trim().toLowerCase()) ? 1 : 0
                    }
                >
                    <CommandInput placeholder="搜索会话标题…" />
                    <CommandList>
                        <CommandEmpty>没有匹配的会话</CommandEmpty>
                        {history.map((conversation) => (
                            <CommandItem
                                key={conversation.id}
                                value={conversation.id}
                                keywords={[conversation.title]}
                                onSelect={() => openConversation(conversation.id)}
                            >
                                <MessageSquare aria-hidden="true" />
                                <span className="truncate">{conversation.title}</span>
                            </CommandItem>
                        ))}
                    </CommandList>
                </Command>
            </CommandDialog>
        </>
    );
}

export function ResearchWorkspace() {
    return (
        <SidebarProvider
            style={{ "--sidebar-width": "18rem" } as CSSProperties}
            className="bg-[#f9faf7] [--sidebar:#f1f5f1] [--sidebar-border:#dde6de] dark:bg-[#111714] dark:[--sidebar:#17221f] dark:[--sidebar-border:#273a33]"
        >
            <WorkspaceContent />
        </SidebarProvider>
    );
}
