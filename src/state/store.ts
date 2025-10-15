import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Contest, Entrant, ContestRound } from '../types/models';

type AppState = {
  contests: Contest[];
  activeContestId?: string;

  createContest: (name: string, round: ContestRound) => string;
  selectContest: (id: string) => void;
  deleteContest: (id: string) => void;
  renameContest: (id: string, name: string) => void;
  setRound: (id: string, round: ContestRound) => void;

  addEntrant: (e: Omit<Entrant, 'id'>) => void;
  removeEntrant: (entrantId: string) => void;
  updateEntrant: (entrantId: string, patch: Partial<Entrant>) => void;
  setScore: (entrantId: string, score: number | null) => void;

  resetAll: () => void;
};

function genId() {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      contests: [],
      activeContestId: undefined,

      createContest: (name, round) => {
        const id = genId();
        const newContest: Contest = {
          id,
          name: name.trim() || 'Untitled Contest',
          dateISO: todayISO(),
          round,
          entrants: [],
          scores: {},
        };
        set((s) => ({
          contests: [newContest, ...s.contests],
          activeContestId: id,
        }));
        return id;
      },

      selectContest: (id) => set({ activeContestId: id }),

      deleteContest: (id) =>
        set((s) => {
          const next = s.contests.filter((c) => c.id !== id);
          const wasActive = s.activeContestId === id;
          return {
            contests: next,
            activeContestId: wasActive ? next[0]?.id : s.activeContestId,
          };
        }),

      renameContest: (id, name) =>
        set((s) => ({
          contests: s.contests.map((c) =>
            c.id === id ? { ...c, name: name.trim() || c.name } : c
          ),
        })),

      setRound: (id, round) =>
        set((s) => ({
          contests: s.contests.map((c) => (c.id === id ? { ...c, round } : c)),
        })),

      addEntrant: (e) =>
        set((s) => {
          const activeId = s.activeContestId;
          if (!activeId) return s;
          const newEntrant: Entrant = { id: genId(), ...e };
          return {
            contests: s.contests.map((c) =>
              c.id === activeId ? { ...c, entrants: [newEntrant, ...c.entrants] } : c
            ),
          };
        }),

      removeEntrant: (entrantId) =>
        set((s) => {
          const activeId = s.activeContestId;
          if (!activeId) return s;
          return {
            contests: s.contests.map((c) => {
              if (c.id !== activeId) return c;
              const { [entrantId]: _, ...restScores } = c.scores;
              return {
                ...c,
                entrants: c.entrants.filter((e) => e.id !== entrantId),
                scores: restScores,
              };
            }),
          };
        }),

      updateEntrant: (entrantId, patch) =>
        set((s) => {
          const activeId = s.activeContestId;
          if (!activeId) return s;
          return {
            contests: s.contests.map((c) =>
              c.id === activeId
                ? {
                    ...c,
                    entrants: c.entrants.map((e) =>
                      e.id === entrantId ? { ...e, ...patch } : e
                    ),
                  }
                : c
            ),
          };
        }),

      setScore: (entrantId, score) =>
        set((s) => {
          const activeId = s.activeContestId;
          if (!activeId) return s;
          return {
            contests: s.contests.map((c) =>
              c.id === activeId
                ? { ...c, scores: { ...c.scores, [entrantId]: score } }
                : c
            ),
          };
        }),

      resetAll: () => set({ contests: [], activeContestId: undefined }),
    }),
    {
      name: '@mock-judge/appState/v3',
      version: 3,
      storage: createJSONStorage(() => AsyncStorage),
      migrate: (state: any) => {
        // Drop legacy fields (mode/entryType); ensure round exists
        if (state?.contests) {
          state.contests = state.contests.map((c: any) => {
            const { entryType: _drop, mode: _drop2, ...rest } = c || {};
            return { round: rest.round ?? 'prelim', ...rest };
          });
        }
        return state;
      },
    }
  )
);
