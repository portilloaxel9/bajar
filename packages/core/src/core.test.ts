import { describe, expect, it } from "vitest";
import { houseLights, isHouseLight, HOUSE_SEEDS, breathAt, CYCLE_MS, placeLights, breathingWithLabel, presenceLabel, welcomeCompanyLabel } from "./index";

describe("breathAt", () => {
  it("inhala los primeros 4 s y exhala los 6 siguientes", () => {
    expect(breathAt(0).phase).toBe("inhale");
    expect(breathAt(3999).phase).toBe("inhale");
    expect(breathAt(4000).phase).toBe("exhale");
    expect(breathAt(CYCLE_MS - 1).phase).toBe("exhale");
    expect(breathAt(CYCLE_MS).phase).toBe("inhale");
  });
});

describe("placeLights", () => {
  it("incluye la luz propia aunque no venga en la lista", () => {
    const lights = placeLights([0.2, 0.7], 0.5);
    expect(lights).toHaveLength(3);
    expect(lights.filter((l) => l.isMe)).toHaveLength(1);
  });

  it("no amontona las luces", () => {
    const seeds = Array.from({ length: 12 }, (_, i) => (i + 0.5) / 12);
    const lights = placeLights(seeds, seeds[0]!);
    let min = Infinity;
    for (const a of lights) for (const b of lights) if (a !== b) min = Math.min(min, Math.hypot(a.x - b.x, a.y - b.y));
    expect(min).toBeGreaterThan(0.08);
  });

  it("una sola luz queda al centro", () => {
    expect(placeLights([], 0.3)[0]).toMatchObject({ x: 0.5, y: 0.5, isMe: true });
  });
});

describe("textos de presencia", () => {
  it("habla con honestidad cuando estás solo", () => {
    expect(presenceLabel(1)).toMatch(/única luz/);
    expect(breathingWithLabel(1)).toBe("");
    expect(breathingWithLabel(2)).toBe("Respirando junto a 1 persona más");
  });
});

describe("welcomeCompanyLabel", () => {
  it("no inventa almas cuando no hay nadie", () => {
    expect(welcomeCompanyLabel(0)).not.toMatch(/\d|otra alma/);
    expect(welcomeCompanyLabel(-1)).toBe(welcomeCompanyLabel(0));
  });
  it("cuenta solo a las demás", () => {
    expect(welcomeCompanyLabel(1)).toBe("Hay otra alma acá, bajando con vos.");
    expect(welcomeCompanyLabel(4)).toBe("Hay 4 almas acá, bajando con vos.");
  });
});

import { anchorsFor, cleanTopics, soltarFor, sortNotesFor, MAX_TOPICS } from "./situation";

describe("situación", () => {
  it("solo deja temas conocidos, sin repetir y como mucho tres", () => {
    expect(cleanTopics(["duelo", "x", "duelo", "soledad", "ansiedad", "insomnio"])).toEqual(["duelo", "soledad", "ansiedad"]);
    expect(cleanTopics(null)).toEqual([]);
    expect(cleanTopics(["duelo", "soledad", "ansiedad", "pareja"]).length).toBe(MAX_TOPICS);
  });
  it("intercala las frases del tema con las de siempre", () => {
    const a = anchorsFor(["duelo"], ["b1", "b2", "b3"]);
    expect(a[1]).toBe("b1");
    expect(a).toContain("b3");
    expect(a.length).toBe(5);
    expect(anchorsFor([], ["b1"])).toEqual(["b1"]);
  });
  it("Soltar usa el disparador del primer tema", () => {
    const base = { placeholder: "base", questions: ["q1", "q2", "q3"] };
    expect(soltarFor(["separacion"], base).placeholder).toBe("Lo que más extraño es…");
    expect(soltarFor([], base)).toEqual(base);
  });
  it("las notas del tema van primero, sin perder las otras", () => {
    const notes = [{ id: 1, topic: null }, { id: 2, topic: "duelo" }, { id: 3, topic: "soledad" }];
    expect(sortNotesFor(notes, ["soledad"]).map((n) => n.id)).toEqual([3, 1, 2]);
    expect(sortNotesFor(notes, []).length).toBe(3);
  });
});

describe("luces de quieto", () => {
  it("completan el cielo y dejan lugar a la gente real", () => {
    const now = Date.UTC(2026, 11, 16, 12);
    expect(houseLights(now, 0).length).toBeGreaterThan(0);
    expect(houseLights(now, 0).length).toBeLessThanOrEqual(6);
    expect(houseLights(now, 6)).toEqual([]);
    expect(houseLights(now, 4).length).toBeLessThanOrEqual(2);
    expect(houseLights(now, 0).every(isHouseLight)).toBe(true);
    expect(isHouseLight(0.5)).toBe(false);
    expect(new Set(HOUSE_SEEDS).size).toBe(HOUSE_SEEDS.length);
  });
});
