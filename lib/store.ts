"use client";
import { useSyncExternalStore } from "react";
import type { Offer, Pax } from "./flights";
import { site } from "./site";

/** Everything the visitor does is kept in this browser. Swap save() for API calls when the backend exists. */
export type ItemKind = "flight" | "hotel" | "holiday" | "visa" | "gift" | "shop";
export type Line = { label: string; amount: number };
export type Draft = {
  kind: ItemKind; title: string; sub: string; photo?: string; good?: string; lines: Line[]; people: number; back: string;
  offer?: Offer; pax?: Pax; date?: string; facts?: [string, string][]; needPassport?: boolean; heldAt?: number;
};
export type Traveller = { title: string; first: string; last: string; dob: string; passport: string; expiry: string };
export type Booking = Draft & { ref: string; made: number; paid: "Paid" | "On hold" | "Cancelled"; method: string; total: number; off: number; extras: Line[]; seats: string[]; travellers: Traveller[]; contact: { email: string; phone: string }; kori: number; change?: string; /** Gift cards: how much of it is used up. */ spent?: number };
type User = { name: string; phone: string };
type State = { user: User | null; kori: number; draft: Draft | null; bookings: Booking[]; saved: string[]; cart: Record<string, number>; login: boolean; note: { id: number; text: string } | null; ready: boolean };

const KEY = "tepantor-1";
const start: State = { user: null, kori: 0, draft: null, bookings: [], saved: [], cart: {}, login: false, note: null, ready: false };
let state = start;
const subs = new Set<() => void>();
const save = () => { try { const { user, kori, draft, bookings, saved, cart } = state; localStorage.setItem(KEY, JSON.stringify({ user, kori, draft, bookings, saved, cart })); } catch {} };
export const set = (p: Partial<State> | ((s: State) => Partial<State>)) => { state = { ...state, ...(typeof p === "function" ? p(state) : p) }; save(); subs.forEach((f) => f()); };
export const get = () => state;
export const load = () => { if (state.ready) return; let s = {}; try { s = JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch {} state = { ...start, ...s, ready: true }; subs.forEach((f) => f()); };
export const useStore = <T,>(f: (s: State) => T): T => useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => f(state), () => f(start));

let n = 0;
export const say = (text: string) => { const id = ++n; set({ note: { id, text } }); setTimeout(() => { if (state.note?.id === id) set({ note: null }); }, 3200); };
export const toggleSaved = (k: string) => { const on = state.saved.includes(k); set({ saved: on ? state.saved.filter((x) => x !== k) : [...state.saved, k] }); say(on ? "Removed from saved" : "Saved to your trips page"); };
export const sum = (l: Line[]) => l.reduce((s, x) => s + x.amount, 0);
export const earn = (total: number) => Math.floor(total / site.koriPer);
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const makeRef = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => LETTERS[b % LETTERS.length]).join("");
