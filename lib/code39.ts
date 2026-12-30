const T: Record<string, string> = { "0": "nnnwwnwnn", "1": "wnnwnnnnw", "2": "nnwwnnnnw", "3": "wnwwnnnnn", "4": "nnnwwnnnw", "5": "wnnwwnnnn", "6": "nnwwwnnnn", "7": "nnnwnnwnw", "8": "wnnwnnwnn", "9": "nnwwnnwnn", A: "wnnnnwnnw", B: "nnwnnwnnw", C: "wnwnnwnnn", D: "nnnnwwnnw", E: "wnnnwwnnn", F: "nnwnwwnnn", G: "nnnnnwwnw", H: "wnnnnwwnn", I: "nnwnnwwnn", J: "nnnnwwwnn", K: "wnnnnnnww", L: "nnwnnnnww", M: "wnwnnnnwn", N: "nnnnwnnww", O: "wnnnwnnwn", P: "nnwnwnnwn", Q: "nnnnnnwww", R: "wnnnnnwwn", S: "nnwnnnwwn", T: "nnnnwnwwn", U: "wwnnnnnnw", V: "nwwnnnnnw", W: "wwwnnnnnn", X: "nwnnwnnnw", Y: "wwnnwnnnn", Z: "nwwnwnnnn", "*": "nwnnwnwnn" };
/** Real Code 39 bars, so a desk scanner reads the booking reference. Returns [x, width] pairs and the total width. */
export const code39 = (s: string) => {
  const bars: [number, number][] = []; let x = 0;
  for (const c of `*${s.toUpperCase().replace(/[^A-Z0-9]/g, "")}*`) { [...T[c]].forEach((k, i) => { const w = k === "w" ? 2.6 : 1; if (i % 2 === 0) bars.push([x, w]); x += w; }); x += 1; }
  return { bars, width: x - 1 };
};
