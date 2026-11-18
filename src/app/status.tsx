import { copy } from "@/lib/copy";

export function Status({ state }: { state: unknown }) {
  if (typeof state !== "string" || !Object.hasOwn(copy.states, state)) return null;
  return <p role="status" className="notice">{copy.states[state as keyof typeof copy.states]}</p>;
}
