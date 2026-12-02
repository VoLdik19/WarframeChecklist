export interface Completion {
  done: number;
  total: number;
  percent: number;
}

export function completion(done: number, total: number): Completion {
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}
