/**
 * The Last Reel — Escape Room
 * Entry point wrapping the single-file game in index.html.
 * The game itself is dependency-free HTML/CSS/JS; this module
 * exposes its puzzle logic in typed form and can serve the page.
 */
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const GAME_TITLE = "The Last Reel — Escape Room";
export const DRAWER_CODE = "1927"; // poster showtime 19:27
export const SYMBOL_SEQUENCE = ["🌙", "🌊", "⭐", "🗝️"] as const;
export const HINT_PENALTY_SECONDS = 30;

export type Item = "brass" | "fuse" | "reel" | "exit";

export interface GameState {
  inventory: Set<Item>;
  drawerOpen: boolean;
  powerOn: boolean;
  reelFound: boolean;
  filmPlayed: boolean;
  safeOpen: boolean;
  escaped: boolean;
  hints: number;
  seconds: number;
}

export function initialState(): GameState {
  return {
    inventory: new Set<Item>(),
    drawerOpen: false,
    powerOn: false,
    reelFound: false,
    filmPlayed: false,
    safeOpen: false,
    escaped: false,
    hints: 0,
    seconds: 0,
  };
}

/** Puzzle chain: poster → drawer → key+fuse → power → reel → film → safe → exit. */
export function progressPercent(s: GameState): number {
  let p = 0;
  if (s.drawerOpen) p += 20;
  if (s.powerOn) p += 20;
  if (s.reelFound) p += 20;
  if (s.filmPlayed) p += 20;
  if (s.safeOpen) p += 10;
  if (s.escaped) p += 10;
  return p;
}

export function tryDrawerCode(s: GameState, code: string): boolean {
  if (code !== DRAWER_CODE) return false;
  s.drawerOpen = true;
  s.inventory.add("brass");
  s.inventory.add("fuse");
  return true;
}

export function trySymbolSequence(s: GameState, seq: readonly string[]): boolean {
  if (!s.filmPlayed) return false;
  if (seq.join() !== SYMBOL_SEQUENCE.join()) return false;
  s.safeOpen = true;
  s.inventory.add("exit");
  return true;
}

export function loadGameHtml(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  return readFileSync(join(here, "index.html"), "utf-8");
}

export function serve(port = 3000): void {
  const html = loadGameHtml();
  createServer((_req, res) => {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
  }).listen(port, () => console.log(`${GAME_TITLE} at http://localhost:${port}`));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  serve(Number(process.env.PORT ?? 3000));
}
