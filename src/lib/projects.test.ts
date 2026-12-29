import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { CHAT_PROJECT, PROJECTS, PROJECT_STATUSES, projectsByStatus } from "@/lib/projects";

const APP = join(process.cwd(), "src/app");

describe("Projektliste (#162)", () => {
  it("hat eindeutige Kennungen", () => {
    const slugs = PROJECTS.map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("verlinkt nur Seiten und Sprungmarken, die es gibt", () => {
    const missing = PROJECTS.flatMap((project) => project.links ?? [])
      .filter(({ href }) => href.startsWith("/"))
      .filter(({ href }) => {
        const [path, anchor] = href.split("#");
        const file = join(APP, path, "page.tsx");
        return !existsSync(file) || (anchor && !readFileSync(file, "utf8").includes(`id="${anchor}"`));
      });
    expect(missing).toEqual([]);
  });

  it("Laufendes ist erreichbar, Geplantes und Ideen haben ein Issue oder ein eigenes Repo", () => {
    for (const project of PROJECTS) {
      if (project.status === "laeuft" || project.status === "demonstrator") {
        expect(project.links?.length, project.slug).toBeGreaterThan(0);
      } else {
        expect(project.issue ?? project.repo, project.slug).toBeTruthy();
      }
    }
  });
});

describe("projectsByStatus", () => {
  it("behält die Reihenfolge der Status und jedes Projekt", () => {
    const groups = projectsByStatus({ chat: true });
    expect(groups.map((group) => group.id)).toEqual(PROJECT_STATUSES.map((status) => status.id));
    expect(groups.flatMap((group) => group.projects)).toHaveLength(PROJECTS.length);
  });

  it("verlinkt den Chat nur, wenn er an ist", () => {
    const chat = (enabled: boolean) =>
      projectsByStatus({ chat: enabled })
        .flatMap((group) => group.projects)
        .find((project) => project.slug === CHAT_PROJECT);
    expect(chat(true)?.links?.map((link) => link.href)).toContain("/#chat");
    expect(chat(false)?.links).toEqual([]);
    expect(chat(false)?.summary).toContain("abgeschaltet");
  });
});
