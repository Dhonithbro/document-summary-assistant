import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  ExtractedDocument,
  SummaryResult,
  SuggestionsResult,
  SummaryLength,
  HistoryEntry,
} from "@/types";

interface AppState {
  // The document currently being worked on (upload -> summary -> suggestions)
  currentDocument: ExtractedDocument | null;
  summaryResult: SummaryResult | null;
  suggestionsResult: SuggestionsResult | null;
  activeSummaryLength: SummaryLength;

  // Recent uploads, synced from GET /api/history
  history: HistoryEntry[];

  // Coarse global flag (e.g. for a navbar indicator); page-level flows track
  // their own detailed stage/progress locally.
  globalLoading: boolean;

  // True once the persisted (localStorage) state has been restored on the
  // client. Pages that would otherwise show an empty state should wait for
  // this to avoid a false "no document" flash before rehydration finishes.
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;

  setCurrentDocument: (doc: ExtractedDocument | null) => void;
  setSummaryResult: (result: SummaryResult | null) => void;
  setSuggestionsResult: (result: SuggestionsResult | null) => void;
  setActiveSummaryLength: (length: SummaryLength) => void;
  setGlobalLoading: (loading: boolean) => void;
  setHistory: (history: HistoryEntry[]) => void;
  removeFromHistory: (id: string) => void;
  resetActiveDocument: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentDocument: null,
      summaryResult: null,
      suggestionsResult: null,
      activeSummaryLength: "medium",
      history: [],
      globalLoading: false,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setCurrentDocument: (doc) =>
        set({ currentDocument: doc, summaryResult: null, suggestionsResult: null }),
      setSummaryResult: (result) => set({ summaryResult: result }),
      setSuggestionsResult: (result) => set({ suggestionsResult: result }),
      setActiveSummaryLength: (length) => set({ activeSummaryLength: length }),
      setGlobalLoading: (loading) => set({ globalLoading: loading }),
      setHistory: (history) => set({ history }),
      removeFromHistory: (id) =>
        set((state) => ({ history: state.history.filter((entry) => entry.id !== id) })),
      resetActiveDocument: () =>
        set({ currentDocument: null, summaryResult: null, suggestionsResult: null }),
    }),
    {
      name: "doc-summary-assistant-store",
      partialize: (state) => ({
        currentDocument: state.currentDocument,
        summaryResult: state.summaryResult,
        suggestionsResult: state.suggestionsResult,
        activeSummaryLength: state.activeSummaryLength,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
