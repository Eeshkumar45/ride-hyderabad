// The player's own destination: finds the way with the game's router, follows it, says the next turn, finds a new way when the rider leaves it.
import type { RoadGraph } from '../core/roads'
import { Follow, Router, type Route, type Vehicle } from '../game/route.ts'
import { pretty } from './map/client.ts'
export interface Turn { at: number; dir: 'left' | 'right' | 'back'; road: string }
export interface Dest { x: number; z: number; name: string; id: string; r: number }
/** Corners of a route: a heading change of more than 48 degrees within 28 m, with the road that follows. */
export function turnsOf(r: Route, roadAt: (x: number, z: number, y: number) => string): Turn[] {
  const out: Turn[] = []; let was = -99
  for (let i = 1; i + 1 < r.n; i++) {
    if (r.cum[i] - was < 30) continue; let a = i, b = i; while (a > 0 && r.cum[i] - r.cum[a] < 14) a--; while (b < r.n - 1 && r.cum[b] - r.cum[i] < 14) b++
    const h0 = Math.atan2(r.x[i] - r.x[a], -(r.z[i] - r.z[a])), h1 = Math.atan2(r.x[b] - r.x[i], -(r.z[b] - r.z[i])); let d = (h1 - h0) * 180 / Math.PI; d = ((d + 540) % 360) - 180; if (Math.abs(d) < 48) continue
    // take the sharpest point of this bend
    let best = Math.abs(d), at = i; for (let j = i + 1; j + 1 < r.n && r.cum[j] - r.cum[i] < 16; j++) { let p = j, q = j; while (p > 0 && r.cum[j] - r.cum[p] < 14) p--; while (q < r.n - 1 && r.cum[q] - r.cum[j] < 14) q++; let e = (Math.atan2(r.x[q] - r.x[j], -(r.z[q] - r.z[j])) - Math.atan2(r.x[j] - r.x[p], -(r.z[j] - r.z[p]))) * 180 / Math.PI; e = ((e + 540) % 360) - 180; if (Math.abs(e) > best) { best = Math.abs(e); at = j; d = e } }
    let k = at; while (k < r.n - 1 && r.cum[k] - r.cum[at] < 26) k++; out.push({ at: r.cum[at], dir: best > 150 ? 'back' : d > 0 ? 'right' : 'left', road: roadAt(r.x[k], r.z[k], r.y[k]) }); was = r.cum[at]; i = at
  }
  return out
}
export class Nav {
  dest: Dest | null = null; route: Route | null = null; turns: Turn[] = []; follow = new Follow(); /** no way there */ lost = false
  private router: Router | null = null; private offFor = 0; private wait = 0; private g: RoadGraph; private pack: () => void
  /** `changed` runs when the line on the map must be drawn again */
  constructor(g: RoadGraph, changed: () => void) { this.g = g; this.pack = changed }
  get busy() { return !!this.router?.busy }
  get left() { return this.route ? this.follow.left : 0 }
  get next(): Turn | null { if (!this.route) return null; const s = this.route.len - this.follow.left; for (const t of this.turns) if (t.at > s + 4) return t; return null }
  /** metres to the next turn */ get toTurn() { const t = this.next; return t && this.route ? t.at - (this.route.len - this.follow.left) : 0 }
  go(d: Dest | null, at: { x: number; y: number; z: number; heading: number }, veh: Vehicle) { this.dest = d; this.route = null; this.turns = []; this.lost = false; this.follow.set(null); if (d) this.search(at, veh); this.pack() }
  private search(at: { x: number; y: number; z: number; heading: number }, veh: Vehicle) { if (!this.g.edges.length) { this.lost = true; return } this.router ??= new Router(this.g); this.wait = 2; if (!this.router.begin({ x: at.x, y: at.y, z: at.z }, { x: this.dest!.x, z: this.dest!.z }, veh, at.heading)) this.lost = true }
  /** Every frame, cheap: a slice of the search, or the place along the route. Returns true on arrival. */
  update(dt: number, p: { x: number; y: number; z: number; heading: number }, veh: Vehicle, slow: boolean): boolean {
    if (!this.dest) return false
    if (this.router?.busy) { const r = this.router.step(50); if (r) { this.route = r; this.follow.set(r); this.turns = turnsOf(r, (x, z, y) => pretty(this.g.edges[this.g.nearest(x, z, 20, y)?.edge ?? -1]?.name ?? '')); this.lost = false; this.offFor = 0; this.pack() } else if (!this.router.busy) { this.lost = !this.route; this.pack() } return false }
    this.wait -= dt; if (!slow || !this.route) return false
    this.follow.update(p.x, p.y, p.z); this.offFor = this.follow.off > 35 ? this.offFor + 0.2 : 0; if (this.offFor > 1.4 && this.wait <= 0) { this.offFor = 0; this.search(p, veh) }
    return this.follow.left < 22 || Math.hypot(p.x - this.dest.x, p.z - this.dest.z) < this.dest.r
  }
  /** x,z pairs for the map */ line() { const r = this.route; if (!r) return null; const a = new Float32Array(r.n * 2); for (let i = 0; i < r.n; i++) { a[i * 2] = r.x[i]; a[i * 2 + 1] = r.z[i] } return a }
}
