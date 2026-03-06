import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Amounts, Expense, Group } from "../backend.d";
import { useActor } from "./useActor";

// ─── Groups ────────────────────────────────────────────────────────────────

export function useListGroups() {
  const { actor, isFetching } = useActor();
  return useQuery<Group[]>({
    queryKey: ["groups"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listGroups();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateGroup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      description,
    }: {
      name: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createGroup(name, description);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
}

export function useDeleteGroup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (groupId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteGroup(groupId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
}

// ─── Participants ──────────────────────────────────────────────────────────

export function useListParticipants(groupId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["participants", groupId?.toString()],
    queryFn: async () => {
      if (!actor || groupId === null) return [];
      return actor.listParticipants(groupId);
    },
    enabled: !!actor && !isFetching && groupId !== null,
  });
}

export function useAddParticipant(groupId: bigint) {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (participant: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addParticipant(groupId, participant);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["participants", groupId.toString()],
      });
      void queryClient.invalidateQueries({
        queryKey: ["balances", groupId.toString()],
      });
    },
  });
}

// ─── Expenses ──────────────────────────────────────────────────────────────

export function useListExpenses(groupId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Expense[]>({
    queryKey: ["expenses", groupId?.toString()],
    queryFn: async () => {
      if (!actor || groupId === null) return [];
      return actor.listExpenses(groupId);
    },
    enabled: !!actor && !isFetching && groupId !== null,
  });
}

export function useAddExpense(groupId: bigint) {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      description,
      amount,
      payer,
      participants,
    }: {
      description: string;
      amount: number;
      payer: string;
      participants: string[];
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addExpense(
        groupId,
        description,
        amount,
        payer,
        participants,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["expenses", groupId.toString()],
      });
      void queryClient.invalidateQueries({
        queryKey: ["balances", groupId.toString()],
      });
    },
  });
}

export function useDeleteExpense(groupId: bigint) {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (expenseId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteExpense(groupId, expenseId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["expenses", groupId.toString()],
      });
      void queryClient.invalidateQueries({
        queryKey: ["balances", groupId.toString()],
      });
    },
  });
}

// ─── Balances ──────────────────────────────────────────────────────────────

export function useCalculateBalances(groupId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Amounts>({
    queryKey: ["balances", groupId?.toString()],
    queryFn: async () => {
      if (!actor || groupId === null)
        return { netBalances: [], settlements: [] };
      return actor.calculateBalances(groupId);
    },
    enabled: !!actor && !isFetching && groupId !== null,
  });
}
