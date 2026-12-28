import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { experience } from "../src/content/experience.ts";
import { phrases, toText } from "../src/content/phrases.ts";
import { projects, smallBuilds } from "../src/content/projects.ts";
import { navLinks, profileLinks, site } from "../src/content/site.ts";
import { getNextProject, getProject } from "../src/lib/projects.ts";
import { generateMaze, seededRandom, solveMaze } from "../src/lib/maze.ts";
import { NARROW, stretchWord, WIDE } from "../src/lib/stretch.ts";
import { readEvents, toAnswer } from "../src/lib/translator.ts";
import { places, tools } from "../src/content/tools.ts";

const allText = JSON.stringify([
  site,
  profileLinks,
  navLinks,
  projects,
  smallBuilds,
  experience,
  phrases,
  places,
  tools,
]);

test("project slugs are unique and safe to use in a web address", () => {
  const slugs = projects.map((project) => project.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9-]+$/);
});

test("every project has links and sections with text", () => {
  for (const project of projects) {
    assert.ok(project.links.length > 0, project.slug);
    assert.ok(project.sections.length > 0, project.slug);
    for (const section of project.sections) assert.ok(section.body.length > 0);
  }
});

test("every outside link uses https", () => {
  const links = [...projects, ...smallBuilds].flatMap((item) => item.links);
  for (const { href } of [...links, ...profileLinks]) {
    assert.equal(new URL(href).protocol, "https:", href);
  }
});

test("projects can be looked up, and 'next' wraps to the start", () => {
  assert.equal(getProject("demura")?.name, "Demura");
  assert.equal(getProject("missing"), undefined);
  const last = projects[projects.length - 1];
  assert.equal(getNextProject(last.slug).slug, projects[0].slug);
});

test("every linked word has exactly one partner in the other language", () => {
  for (const phrase of phrases) {
    const urdu = phrase.urdu.flatMap((token) => token.link ?? []);
    const english = phrase.english.flatMap((token) => token.link ?? []);
    assert.equal(new Set(urdu).size, urdu.length, phrase.id);
    assert.deepEqual([...urdu].sort(), [...english].sort(), phrase.id);
  }
});

test("splitting sentences into words kept them intact", () => {
  assert.equal(toText(phrases[0].urdu), "Chalo koi jugaad lagate hain is masle ka.");
  assert.equal(toText(phrases[0].english), "Let's figure out a workaround for this problem.");
  assert.equal(toText(phrases[3].urdu), "Yara usko samjhana deewar se sar phorne wali baat hai.");
});

test("A* solves the maze by walking only through openings", () => {
  for (const seed of [1, 7, 42]) {
    const maze = generateMaze(32, 18, seededRandom(seed));
    const { path } = solveMaze(maze);
    assert.equal(path[0], 0);
    assert.equal(path.at(-1), 32 * 18 - 1);
    for (let i = 1; i < path.length; i++) assert.ok(maze.open[path[i - 1]].has(path[i]));
  }
});

test("the resume file exists", () => {
  assert.ok(existsSync(new URL(`../public${site.resume}`, import.meta.url)));
});

test("no phone number in the page text", () => {
  assert.doesNotMatch(allText, /\+\d[\d\s()-]{8,}/);
});

test("no filler words or long dashes in the copy", () => {
  assert.doesNotMatch(
    allText,
    /—|passionate|cutting-edge|seamless|leverag|state-of-the-art|innovative|robust|empower/i,
  );
});

test("every tool points at a real place, and every place has a tool", () => {
  const ids = places.map((place) => place.id);
  const used = new Set(tools.flatMap((tool) => tool.usedIn));
  for (const id of used) assert.ok(ids.includes(id), id);
  for (const id of ids) assert.ok(used.has(id), id);
  for (const place of places) {
    if (place.href) assert.ok(getProject(place.href.replace("/work/", "")), place.href);
  }
});

test("letters near the pointer widen while the word keeps its length", () => {
  const letters = Array.from({ length: 8 }, (_, i) => ({ x: i * 40, y: 0, size: 40 }));
  const widths = stretchWord(letters, { x: 0, y: 0 }, 105, 120);
  assert.ok(widths[0] > 115 && widths[7] < 105);
  for (const width of widths) assert.ok(width >= NARROW && width <= WIDE);
  const average = widths.reduce((sum, width) => sum + width, 0) / widths.length;
  assert.ok(Math.abs(average - 105) < 6, String(average));
  const far = stretchWord(letters, { x: 5000, y: 5000 }, 105, 120);
  for (const width of far) assert.ok(Math.abs(width - 105) < 0.01);
});

test("the translator's replies are read correctly", () => {
  const reply = 'event: complete\ndata: ["There was a lot of work today."]\n\n';
  assert.equal(readEvents(reply), "There was a lot of work today.");
  assert.equal(readEvents("event: error\ndata: null\n\n"), null);
  assert.equal(readEvents("<!doctype html>"), null);
  assert.deepEqual(toAnswer("Hello"), { kind: "translated", text: "Hello" });
  assert.equal(toAnswer("Please provide a Roman Urdu sentence for translation.").kind, "not-urdu");
  assert.equal(toAnswer("The translator isn't available right now. Please try again in a minute.").kind, "unavailable");
  assert.equal(toAnswer("CRITICAL ERROR: GROQ_API_KEY secret is missing.").kind, "unavailable");
  assert.equal(toAnswer(null).kind, "unavailable");
});
