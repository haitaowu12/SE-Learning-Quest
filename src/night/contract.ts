// The Ninth Light, Lantern Night. Results are earned by play, replayed from each game's state.
export type Finding = { late: number; proof: 'gate' | 'deck' }; // late=5 s. Which observation will Sera arrange at the final watch?
export type Salvage = { spare: boolean; buffer: boolean }; // Manta brings a spare radio cell? Repair provides queued deck messages?
export type Relay = { backup: boolean; lag: number }; // two independent paths? max new deck-to-Drift latency in seconds (1..12)
export type Service = { times: number[]; departure: number; bus: boolean }; // ordered 8 boarding-ready times & ferry departure, seconds from 20:00.
export type Episode<S, T> = { state: S; save: (s: S) => void; finish: (s: S) => void; input: T };
