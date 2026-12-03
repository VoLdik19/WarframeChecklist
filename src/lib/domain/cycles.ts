import type { CycleDefinition } from '#lib/config/cycles.ts';
import type { CycleState } from '#lib/types/worldstate.ts';

export interface ProjectedCycle {
  state: string;
  /** ISO time the current state ends. */
  expiry: string;
  /** State that comes after the current one. */
  nextState: string;
}

const MINUTE = 60_000;
/** Safety cap; even a day-old Orb Vallis snapshot needs < 100 steps. */
const MAX_STEPS = 1_000;

/**
 * Rolls a cycle forward from the last API snapshot. Cycles rotate on fixed timers, so when the API lags behind
 * (stale worldstate) the current state and countdown can still be computed instead of showing "updating…".
 */
export function projectCycle(definition: CycleDefinition, cycle: CycleState, now: number): ProjectedCycle {
  const order = Object.keys(definition.states);
  const next = (state: string) => order[(order.indexOf(state) + 1) % order.length];
  let expiry = Date.parse(cycle.expiry);

  if (!order.includes(cycle.state) || Number.isNaN(expiry)) {
    return { state: cycle.state, expiry: cycle.expiry, nextState: next(cycle.state) };
  }

  let state = cycle.state;
  for (let step = 0; expiry <= now && step < MAX_STEPS; step++) {
    state = next(state);
    expiry += definition.states[state].minutes * MINUTE;
  }
  return { state, expiry: new Date(expiry).toISOString(), nextState: next(state) };
}
