export const DAY_SLOTS = ["morning", "daytime", "evening"] as const;
export type DaySlot = (typeof DAY_SLOTS)[number];
export type SingleSlot = DaySlot | "anytime";
export type CardSlot = SingleSlot | readonly DaySlot[];

export const SLOT_LABELS: Record<SingleSlot, string> = {
  morning: "早晨",
  daytime: "日间",
  evening: "晚间",
  anytime: "随时",
};

export function isDaySlot(slot: string | null | undefined): slot is DaySlot {
  return DAY_SLOTS.some((band) => band === slot);
}

export function cardSlotLabel(slot: CardSlot = "anytime"): string {
  return typeof slot === "string"
    ? SLOT_LABELS[slot]
    : DAY_SLOTS.filter((band) => slot.includes(band)).map((band) => SLOT_LABELS[band]).join("、");
}

export function matchesCardSlot(slot: CardSlot | undefined, band: string): boolean {
  if (!slot || slot === "anytime") return true;
  return typeof slot === "string" ? slot === band : slot.some((entry) => entry === band);
}

export function firstCardSlot(slot?: CardSlot): SingleSlot {
  if (typeof slot === "string") return slot;
  return DAY_SLOTS.find((band) => slot?.includes(band)) ?? "anytime";
}
