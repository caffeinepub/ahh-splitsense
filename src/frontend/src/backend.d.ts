import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Participant = string;
export interface Settlement {
    to: Participant;
    from: Participant;
    amount: number;
}
export type Time = bigint;
export interface Group {
    id: bigint;
    owner: Principal;
    name: string;
    description: string;
}
export interface Amounts {
    settlements: Array<Settlement>;
    netBalances: Array<[string, number]>;
}
export interface Expense {
    id: bigint;
    participants: Array<Participant>;
    date: Time;
    description: string;
    groupId: bigint;
    payer: Participant;
    amount: number;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addExpense(groupId: bigint, description: string, amount: number, payer: Participant, participants: Array<Participant>): Promise<bigint>;
    addParticipant(groupId: bigint, participant: Participant): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    calculateBalances(groupId: bigint): Promise<Amounts>;
    createGroup(name: string, description: string): Promise<bigint>;
    deleteExpense(groupId: bigint, expenseId: bigint): Promise<void>;
    deleteGroup(groupId: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listExpenses(groupId: bigint): Promise<Array<Expense>>;
    listGroups(): Promise<Array<Group>>;
    listParticipants(groupId: bigint): Promise<Array<Participant>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
