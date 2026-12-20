import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  away,
  built,
  clients,
  experience,
  interests,
  journey,
  loopStages,
  productPages,
  profile,
  retroLedgerPage,
  slugOf,
  yearsSince,
} from './content';

const ids = (items: { id: string }[]) => items.map((item) => item.id);
const isUnique = (values: string[]) => new Set(values).size === values.length;

describe('site content', () => {
  it('has unique ids wherever items are rendered as lists', () => {
    expect(isUnique(ids(loopStages))).toBe(true);
    expect(isUnique(ids(interests.items))).toBe(true);
    expect(isUnique(ids(experience))).toBe(true);
    expect(isUnique(ids(journey.paths))).toBe(true);
    journey.paths.forEach((path) => expect(isUnique(ids(path.steps))).toBe(true));
    expect(isUnique(ids(clients.groups))).toBe(true);
    expect(isUnique(clients.groups.flatMap((group) => group.names))).toBe(true);
    expect(isUnique(ids(built.items))).toBe(true);
    expect(isUnique(ids(away.places))).toBe(true);
    expect(isUnique(away.places.flatMap((group) => group.names))).toBe(true);
  });

  it('gives every project page secure links, and unique ids for its sections and items', () => {
    expect(isUnique(productPages.map(slugOf))).toBe(true);
    productPages.forEach((page) => {
      const links = page.sections.flatMap((section) => [
        ...(section.links ?? []),
        ...(section.items ?? []).flatMap((item) => item.links ?? []),
      ]);
      expect(links.length).toBeGreaterThan(0);
      links.forEach((link) => expect(link.href).toMatch(/^https:\/\//));
      expect(isUnique(ids(page.sections))).toBe(true);
      page.sections.forEach((section) => expect(isUnique(ids(section.items ?? []))).toBe(true));
    });
  });

  it('says on every project page what it reads, writes and sends, and what it does in a team', () => {
    // Retro Ledger's page predates this rule and covers the same ground under other headings.
    productPages
      .filter((page) => page !== retroLedgerPage)
      .forEach((page) => {
        const titles = page.sections.map((section) => section.title);
        expect(titles).toContain('What it reads, writes and sends');
        expect(titles).toContain('What it does in a team');
      });
  });

  it('links every project page from "Things I’ve built", and lists it in the sitemap', () => {
    const sitemap = readFileSync('public/sitemap.xml', 'utf8');
    const linked = built.items.flatMap((item) => (item.page ? [item.page] : []));
    productPages.forEach((page) => {
      expect(linked).toContain(page.path);
      expect(sitemap).toContain(`<loc>https://thisnamespace.com${page.path}</loc>`);
    });
    expect(linked).toHaveLength(productPages.length);
  });

  it('puts installing the skill first on the Retro Ledger page', () => {
    const install = retroLedgerPage.sections.find((section) => section.id === 'rl-install');
    expect(install?.items?.map((item) => item.id)).toEqual(['skill', 'extension', 'run']);
    expect(built.items.find((item) => item.id === 'retro-ledger')?.page).toBe(retroLedgerPage.path);
  });

  it('gives every built item at least one secure link', () => {
    built.items.forEach((item) => {
      expect(item.links.length).toBeGreaterThan(0);
      item.links.forEach((link) => expect(link.href).toMatch(/^https:\/\//));
    });
  });

  it('links work done for an employer to where the employer published it', () => {
    // Decided on 20 Dec 2026: work done for an employer goes on the site only as something
    // that employer has published, with a link to the public source.
    expect(experience.find((entry) => entry.id === 'teamviewer')?.link).toBeDefined();
    experience.forEach((entry) => {
      if (entry.link) expect(entry.link.href).toMatch(/^https:\/\//);
    });
  });

  it('counts whole years since a date', () => {
    const start = new Date(2008, 9, 1);
    expect(yearsSince(start, new Date(2026, 11, 20))).toBe(18);
    expect(yearsSince(start, new Date(2026, 8, 30))).toBe(17);
    expect(yearsSince(start, new Date(2026, 9, 1))).toBe(18);
  });

  it('gives every interest a title and a body', () => {
    interests.items.forEach((item) => {
      expect(item.title).not.toBe('');
      expect(item.body).not.toBe('');
    });
  });

  it('keeps private detail off the site', () => {
    const everything = JSON.stringify({
      profile,
      loopStages,
      interests,
      journey,
      experience,
      built,
      away,
    });

    // Decided on 27 Nov 2026: no team sizes. Changed on 19 Dec 2026: common tool names are fine,
    // but nothing about how an employer's systems are set up (scale, versions, wiring, security).
    expect(everything).not.toMatch(/\b30 people\b/i);
  });

  it('has no measured claim older than 30 days', () => {
    // A claim marked "As of" or "Counted on" a date is a number that goes stale. The Factory
    // page kept an old count for two weeks after it changed (Retro Ledger R-002), so a claim
    // past 30 days fails here until it is counted again and its date moved.
    const everything = JSON.stringify({ built, productPages, interests, journey, clients });
    const months =
      'January|February|March|April|May|June|July|August|September|October|November|December';
    const dated = new RegExp(`(?:As of|Counted on) (\\d{1,2}) (${months}) (\\d{4})`, 'g');
    const stale = [...everything.matchAll(dated)].filter(([, day, month, year]) => {
      const days = (Date.now() - new Date(`${day} ${month} ${year} UTC`).getTime()) / 86_400_000;
      return days > 30;
    });
    expect(stale.map(([claim]) => claim)).toEqual([]);
  });

  it('uses a contact address on the site domain', () => {
    expect(profile.email).toMatch(/@thisnamespace\.com$/);
  });
});
