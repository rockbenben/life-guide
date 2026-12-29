const amber = ["#fff0cf", "#99571f", "#ffbc51"] as const;
const jade = ["#ddf1eb", "#21665d", "#84c5ad"] as const;
const sky = ["#e2eff8", "#315e80", "#94c9e7"] as const;
const peach = ["#fae6df", "#994e3a", "#f3ac8b"] as const;
const sage = ["#e9f0d9", "#486837", "#a9cc79"] as const;
const iris = ["#ede8f7", "#5a528a", "#b8ace0"] as const;

const motifs = {
  sunrise: [amber, "M15 27a9 9 0 0 1 18 0Z", "M10 27h28M13 31h10m4 0h7m-15 4h10M24 10v4m-10 0 3 3m17-3-3 3m-21 3 3 1m25-1-3 1"],
  eye: [jade, "M30 25a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z", "M24 12v3m-10 0 2 3m18-3-2 3M26 25a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z", "M10 25Q24 8 38 25 24 42 10 25Z"],
  bubbles: [sky, "M20 13q-8 10-8 15a8 8 0 0 0 16 0q0-5-8-15Z", "M16 28q0 4 4 4M30 13h6m-3-3v6M36 23a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm-2 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z", "M36 23a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"],
  egg: [amber, "M30 25a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z", "M21 25q0-3 3-3", "M29 12q7 2 6 10c-1 5 4 10-3 13-5 2-7-1-12 0-9 2-13-9-6-15 5-4 7-11 15-8Z"],
  sun: [amber, "M32 24a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z", "M24 10v3m0 22v3M10 24h3m22 0h3M14 14l2 2m16 16 2 2M14 34l2-2m16-16 2-2"],
  lotion: [peach, "M13 14h16l-3 17H16ZM16 34h10v3H16Z", "M13 11h16v3H13ZM21 18q-3 4-3 6a3 3 0 0 0 6 0q0-2-3-6ZM34 17v6m-3-3h6m-4 7v3m-1.5-1.5h3"],
  bath: [iris, "M11 23h26q-1 11-8 11H19q-7 0-8-11Z", "M9 23h30M17 34l-1 2m15-2 1 2M17 19c-4-4 3-4 0-8m7 8c-4-4 3-4 0-8m7 8c-4-4 3-4 0-8"],
  tooth: [sky, "M33 10q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5Z", "M18 19q0-3 3-3", "M24 14c-10-6-15 3-10 12 2 4 1 10 5 10 3 0 2-9 5-9s2 9 5 9c4 0 3-6 5-10 5-9 0-18-10-12Z"],
  wind: [jade, "M11 18q1-8 10-8-1 9-10 8Z", "M14 22h16a4 4 0 1 0-4-4M10 26h24q4 0 4-3M17 30h9a3 3 0 1 1-3 3"],
  stretch: [iris, "M27.5 14a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM19 21h10l-2 8h-6Z", "M19 21l-7-8m17 8 7-8m-15 16-6 8m12-8 6 8"],
  bowl: [peach, "M11 23h26q-2 10-13 10T11 23Z", "M19 33v2h10v-2M13 23q1-6 6-6 5-6 10 0 5 0 6 6M25 17l10-7m-6 8 9-4"],
  step: [jade, "M12 29l4-13 6 5 4-2q4 7 10 8l1 5H12Z", "M12 29h24m-9-8-3 3m6 0-2 2M11 12l2 2m-5 3h3"],
  heart: [peach, "M24 36C4 23 10 7 24 16 38 7 44 23 24 36Z", "M15 24h5l2-4 4 8 2-4h5"],
  glass: [sky, "M15 22q5-3 9 0t9 0l-2 13H17Z", "M15 22l-1-10h20l-1 10M20 26l.5 5"],
  fish: [sky, "M11 24Q20 11 32 22l5-5v14l-5-5Q20 37 11 24Z", "M20 18q6 6 0 12m-3-7v1"],
  wine: [peach, "M15 19q-2 10 9 10t9-10q-5 2-9 0t-9 0Z", "M15 19l2-7h14l2 7m-9 10v7m-6 0h12"],
  clock: [amber, "M24 12a12 12 0 0 1 12 12H24Z", "M24 16v9l-5 4", "M36 24a12 12 0 1 1-24 0 12 12 0 0 1 24 0Z"],
  kiwi: [sage, "M36 24a12 12 0 1 1-24 0 12 12 0 0 1 24 0Z", "M24 16v2m0 12v2m-8-8h2m12 0h2m-14-6 2 2m8 8 2 2m0-12-2 2m-8 8-2 2"],
  chocolate: [peach, "M20 9l16 8-12 23-16-8Z", "M28 13 16 36M16 17l16 8m-20 0 16 8"],
  oil: [amber, "M29 24q-6 8-6 10a6 6 0 0 0 12 0q0-2-6-10Z", "M13 35V22q0-4 5-6v-5h6v5q5 2 5 4m-12-9h8M13 26h7m-7 9h6"],
  sprig: [sage, "M23 24q-11 0-11-11 11 0 11 11ZM25 30q0-10 11-10-1 10-11 10Zm0-12q0-8 8-8-1 8-8 8Z", "M23 37q-1-13 2-19m-2 6-5-5m5 13 7-7"],
} as const;

const actionMotifs = new Map<string, keyof typeof motifs>([
  ["morning-light", "sunrise"],
  ["eyelid-clean", "eye"],
  ["face-wash", "bubbles"],
  ["breakfast-protein-timing", "egg"],
  ["vitamin-d-sun-exposure", "sun"],
  ["sunscreen-reapply", "lotion"],
  ["daytime-baihui", "sun"],
  ["nasal-rinse", "bubbles"],
  ["pre-sleep-hot-bath", "bath"],
  ["evening-neiguan", "heart"],
  ["sunscreen-circle-application", "lotion"],
  ["brush-teeth", "tooth"],
  ["floss", "tooth"],
  ["moisturize-3t", "lotion"],
  ["vascular-stretch", "stretch"],
  ["iron-daily-three-mg-plan", "bowl"],
  ["bee-breathing", "wind"],
  ["lymph-drainage", "heart"],
  ["jaw-muscle-massage", "clock"],
  ["heel-raise", "step"],
  ["toe-exercise", "step"],
  ["brisk-walk-weekly-sixty-minutes", "step"],
  ["chair-squat-rainy-day", "stretch"],
  ["four-action-breathing-stretch-routine", "wind"],
  ["knee-gentle-stretch", "stretch"],
  ["daily-breathing-meditation", "wind"],
  ["arrectus-pili-stretch", "stretch"],
  ["scheduled-toilet-visits", "clock"],
  ["daily-protein-target", "bowl"],
  ["calculate-daily-protein-intake", "egg"],
  ["daily-omega-3-oil", "oil"],
  ["chocolate-daily-intake", "chocolate"],
  ["daily-two-green-kiwis", "kiwi"],
  ["daily-water-and-milk", "glass"],
  ["vitamin-d-fish-intake", "fish"],
  ["potassium-daily-target", "bowl"],
  ["reduce-total-not-spread-risk", "wine"],
  ["calculate-pure-alcohol-intake", "wine"],
]);

export function ActionIcon({ id }: { id: string }) {
  const [[paper, ink, color], shape, lines, base] = motifs[actionMotifs.get(id) ?? "sprig"];
  return (
    <svg class="lg-action-icon" viewBox="0 0 48 48" width="46" height="46"
      aria-hidden="true" focusable="false" stroke={ink} stroke-width="1.7"
      stroke-linecap="round" stroke-linejoin="round">
      <circle cx="24" cy="24" r="24" fill={paper} stroke="none" />
      {base && <path d={base} fill="#fffefa" />}
      <path d={shape} fill={color} />
      <path d={lines} fill="none" />
    </svg>
  );
}
