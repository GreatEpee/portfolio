import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { experience } from "../src/content/experience.ts";
import { phrases } from "../src/content/phrases.ts";
import { projects, smallBuilds } from "../src/content/projects.ts";
import { navLinks, profileLinks, site } from "../src/content/site.ts";
import { getNextProject, getProject } from "../src/lib/projects.ts";

const allText = JSON.stringify([
  site,
  profileLinks,
  navLinks,
  projects,
  smallBuilds,
  experience,
  phrases,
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
