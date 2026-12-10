"use client";

import { MessageSquare, Search, SquarePen, Telescope } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/shacn/button";
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/shacn/command";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarTrigger,
    useSidebar,
} from "@/components/shacn/sidebar";
import { useResearchHistory } from "@/lib/research/history.client";

export function SessionSidebar({ onNewSession }: { onNewSession: () => void }) {
    const { isMobile, open, setOpenMobile } = useSidebar();
    const { sessionId } = useParams<{ sessionId?: string }>();
    const router = useRouter();
    const history = useResearchHistory() ?? [];
    const [searchOpen, setSearchOpen] = useState(false);

    function openSession(id: string) {
        setSearchOpen(false);
        setOpenMobile(false);
        router.push(`/research/${encodeURIComponent(id)}`);
    }

    return (
        <>
            <Sidebar
                collapsible="offcanvas"
                inert={!isMobile && !open}
                className="motion-reduce:transition-none"
            >
                <SidebarHeader className="flex-row items-center gap-2 border-b border-emerald-950/10 px-3 py-3 dark:border-emerald-100/10">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span
                            aria-hidden="true"
                            className="grid size-8 shrink-0 place-items-center rounded-md bg-emerald-900 text-white dark:bg-emerald-300 dark:text-emerald-950"
                        >
                            <Telescope
                                className="size-[18px]"
                                strokeWidth={1.7}
                            />
                        </span>
                        <span className="truncate text-base font-semibold tracking-[-0.04em]">
                            DeepResearch
                        </span>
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
                                <SidebarMenuButton
                                    onClick={onNewSession}
                                    className="hover:bg-emerald-950/8 dark:hover:bg-emerald-100/10"
                                >
                                    <SquarePen aria-hidden="true" />
                                    <span>新建会话</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                    <SidebarGroup>
                        <SidebarGroupLabel>最近会话</SidebarGroupLabel>
                        {history.length === 0 ? (
                            <p className="px-2 py-1.5 text-xs text-muted-foreground">
                                暂无会话
                            </p>
                        ) : (
                            <SidebarMenu>
                                {history.map((session) => (
                                    <SidebarMenuItem key={session.id}>
                                        <SidebarMenuButton
                                            isActive={session.id === sessionId}
                                            aria-current={
                                                session.id === sessionId
                                                    ? "true"
                                                    : undefined
                                            }
                                            title={session.title}
                                            onClick={() =>
                                                openSession(session.id)
                                            }
                                            className="hover:bg-emerald-950/8 data-active:bg-emerald-900/10 dark:hover:bg-emerald-100/10 dark:data-active:bg-emerald-300/15"
                                        >
                                            <MessageSquare aria-hidden="true" />
                                            <span>{session.title}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        )}
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>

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
                        keywords?.[0]
                            ?.toLowerCase()
                            .includes(query.trim().toLowerCase())
                            ? 1
                            : 0
                    }
                >
                    <CommandInput placeholder="搜索会话标题…" />
                    <CommandList>
                        <CommandEmpty>没有匹配的会话</CommandEmpty>
                        {history.map((session) => (
                            <CommandItem
                                key={session.id}
                                value={session.id}
                                keywords={[session.title]}
                                onSelect={() => openSession(session.id)}
                            >
                                <MessageSquare aria-hidden="true" />
                                <span className="truncate">
                                    {session.title}
                                </span>
                            </CommandItem>
                        ))}
                    </CommandList>
                </Command>
            </CommandDialog>
        </>
    );
}
