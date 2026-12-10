/**
 * 管理研究工作区的 Zustand 状态，供主题表单和会话详情页共享。
 * - sessionId：当前打开的研究会话 ID，null 表示尚未打开会话。
 * - topic：用户输入的研究主题。
 * - questions：AI 生成的澄清问题，类型为只读字符串数组。
 */
import { createContext, useContext } from "react";
import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";

type ResearchData = {
  sessionId: string | null;
  topic: string;
  questions: readonly string[];
};

type DeepResearchState = ResearchData & {
  setTopic: (topic: string) => void;
  setSession: (sessionId: string, topic: string, questions: string[]) => void;
  resetDraft: () => void;
};

const emptyDraft: ResearchData = { sessionId: null, topic: "", questions: [] };

export function createDeepResearchStore() {
  return createStore<DeepResearchState>()((set) => ({
    ...emptyDraft,
    setTopic: (topic) => set({ topic }),
    setSession: (sessionId, topic, questions) =>
      set({ sessionId, topic, questions }),
    resetDraft: () => set(emptyDraft),
  }));
}

export const DeepResearchStoreContext = createContext<ReturnType<
  typeof createDeepResearchStore
> | null>(null);

export function useDeepResearchStore<T>(
  selector: (state: DeepResearchState) => T,
) {
  const store = useContext(DeepResearchStoreContext);
  if (!store) {
    throw new Error("useDeepResearchStore must be used within Workspace");
  }
  return useStore(store, selector);
}
