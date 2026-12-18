import workData from "../../data/work-items.json";
import peopleData from "../../data/people-and-clients.json";
import { addDaysIso } from "./format";

export const TODAY = workData.today;
export const BASE_ITEMS = workData.items;
export const PEOPLE = peopleData.people;
export const CLIENTS = peopleData.clients;

export const PEOPLE_MAP = new Map(
  PEOPLE.map((person) => [person.initials, person])
);

// Deterministic 5x dataset so overloaded counts stay stable across filters and reloads.
export function buildItemsForMode(mode) {
  if (mode === "empty") return [];
  if (mode === "normal") return BASE_ITEMS;

  const waveShifts = [0, 3, -2, 6, 9];
  const result = [];
  let nextNum = 101;

  for (let wave = 0; wave < 5; wave++) {
    const dayShift = waveShifts[wave];
    for (let i = 0; i < BASE_ITEMS.length; i++) {
      const src = BASE_ITEMS[i];
      if (wave === 0) {
        result.push(src);
      } else {
        result.push({
          ...src,
          id: `WRD-${nextNum}`,
          title: `${src.title} (Batch ${wave + 1})`,
          due: addDaysIso(src.due, dayShift),
        });
      }
      nextNum++;
    }
  }

  return result;
}
