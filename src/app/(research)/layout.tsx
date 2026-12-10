import type { ReactNode } from "react";

import { Workspace } from "@/components/research/workspace";

export default function ResearchLayout({ children }: { children: ReactNode }) {
    return <Workspace>{children}</Workspace>;
}
