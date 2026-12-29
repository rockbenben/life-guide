import type { Slot } from "../domain/day.ts";

export function DayLandscape({ slot }: { slot: Slot }) {
  const night = slot === "evening";
  const morning = slot === "morning";
  const sky = night ? "#182942" : morning ? "#184541" : "#135058";
  const light = night ? "#fff3cf" : morning ? "#ffdc91" : "#fff4c6";
  return (
    <svg class="lg-landscape" aria-hidden="true" focusable="false"
      viewBox="0 0 320 160" preserveAspectRatio="none">
      <defs>
        <radialGradient id="lg-sky" gradientUnits="userSpaceOnUse" cx="253" cy="85" r="120">
          <stop stop-color={night ? "#628399" : morning ? "#e4b979" : "#aed6c6"} />
          <stop offset=".57" stop-color={night ? "#334d68" : morning ? "#44736a" : "#388289"} />
          <stop offset="1" stop-color={sky} />
        </radialGradient>
        <linearGradient id="lg-lake" x2="0" y2="1">
          <stop stop-color={night ? "#8da8b5" : "#ece1b3"} />
          <stop offset="1" stop-color={night ? "#304760" : "#4d9585"} />
        </linearGradient>
        {night && (
          <mask id="lg-moon" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="160">
            <path fill="white" d="M0 0h320v160H0z" />
            <path d="M259 35h0" stroke="black" stroke-linecap="round" stroke-width="34" vector-effect="non-scaling-stroke" />
          </mask>
        )}
        <path id="lg-pine" d="M0 0l-3 8 2-1-4 7 3-1-5 7 5-1-6 8 7-2v6h2v-6l6 1-5-7 5 1-6-8 4 1-4-6 2 1Z" />
      </defs>

      <path fill="url(#lg-sky)" d="M0 0h320v160H0z" />
      <path d={morning ? "M250 65l.01 .01" : "M250 47l.01 .01"} stroke={light}
        stroke-linecap="round" stroke-width={night ? 34 : 38} vector-effect="non-scaling-stroke"
        mask={night ? "url(#lg-moon)" : undefined} />
      {night ? (
        <g fill={light}>
          <path d="M212 38l1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM297 16l.8 3 3 .8-3 .8-.8 3-.8-3-3-.8 3-.8Z" />
          <path stroke={light} stroke-linecap="round" stroke-width="1.8" d="M233 11h0m49 31h0m-55 23h0m40-47h0m41 17h0m-110-16h0" />
        </g>
      ) : (
        <path fill="#153934" d="M198 48q6-2 10 2 2-6 10-7-7 3-9 10-4-5-11-5Zm15 11q4-3 8-1 1-4 6-5-4 2-5 7-5-2-9-1Z" />
      )}
      <path fill="#fff7dc" opacity=".48" d="M320 60h-47l13-2q5-4 11-2 8-6 14-2l9-1ZM201 81l16-2q6-4 13-1l24 1Zm69-14 50-2v2Z" />

      <path fill={night ? "#55748a" : "#91afa0"}
        d="M0 106l56-6 33 8 42-6 11 2 39-9 9 1 16-5 6-4 10 3 13-2 17 5 16-9 8-1 22-13 22 15v47H0Z" />
      <path fill={night ? "#36526c" : "#548579"}
        d="M0 99l21 5 7-2 16 6 13-1 40 7 41-8 13 2 16-4 27 4 44-11 13 1 23-5 24-12 22 2v49H0Z" />
      <path fill={night ? "#213e56" : "#295f55"}
        d="M0 109l42 12 91-5 46-6 17 1 13-4 15 2 25 6 24-7 11-7 18-5 18-10v42H0Z" />
      <path fill="url(#lg-lake)" d="M65 115h239v45H65z" />
      <path fill={light} d="M213 116h68l-19 2h-24Zm13 5 42-1-13 2Zm10 3h24l-16 2Zm11 4h23l-10 1Zm-27 3h36l-26 2Zm13 5 29-1-16 2Zm-42-12 23-1-8 2Zm4 15h30l-14 1Z" />
      <g fill={night ? "#142c41" : "#143f37"}>
        <path d="M0 101l30 5 9 4 32-2 21 6 19-1 23 7 33 2 18 6h-62l25 11 42 2 15 6-67 13H0ZM320 99l-28 11-22 11 50-1Z" />
        <use href="#lg-pine" transform="translate(305 89) scale(.65)" />
        <use href="#lg-pine" transform="translate(296 100) scale(.45)" />
      </g>
      <g fill={night ? "#0d1c2e" : "#0c302d"}>
        <path d="M0 121l39 3 27 8 30-1 37 14 54 9 21 6H0Zm320-6-18 9-4 6-22 4-15 9-28 3-24 14h111Z" />
        <use href="#lg-pine" transform="translate(15 96) scale(1.2)" />
        <use href="#lg-pine" transform="translate(29 106) scale(.78)" />
        <use href="#lg-pine" transform="translate(48 112) scale(.65)" />
        <use href="#lg-pine" transform="translate(85 120) scale(.48)" />
        <use href="#lg-pine" transform="translate(270 126) scale(.55)" />
        <use href="#lg-pine" transform="translate(285 112) scale(.82)" />
        <use href="#lg-pine" transform="translate(311 76) scale(1.7)" />
      </g>
    </svg>
  );
}
