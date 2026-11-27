/**
 * Reads the public contribution calendar from github.com/users/<name>/contributions
 * (the same data as the green squares on a GitHub profile).
 * Runs on the server only, cached and refreshed once a day. Returns null if GitHub
 * can't be reached, so the section simply hides instead of breaking the page.
 */

export type ContributionDay = { date: string; level: 0 | 1 | 2 | 3 | 4; count: number };

export type Contributions = {
  days: ContributionDay[];
  total: number;
  activeDays: number;
  longestStreak: number;
};

export async function getContributions(username: string): Promise<Contributions | null> {
  if (!username) return null;
  try {
    const res = await fetch(`https://github.com/users/${encodeURIComponent(username)}/contributions`, {
      headers: { "User-Agent": "Mozilla/5.0 (portfolio contribution graph)" },
      next: { revalidate: 86400 }, // once a day
    });
    if (!res.ok) return null;
    const html = await res.text();

    // Each day is a <td data-date data-level>; its count is in a matching <tool-tip for="…">.
    const tips = new Map<string, number>();
    for (const m of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>([^<]+)/g)) {
      const n = /^(\d+) contribution/.exec(m[2].trim());
      tips.set(m[1], n ? Number(n[1]) : 0);
    }
    const days: ContributionDay[] = [];
    for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})" id="(contribution-day-component-[\d-]+)" data-level="([0-4])"/g)) {
      days.push({ date: m[1], level: Number(m[3]) as ContributionDay["level"], count: tips.get(m[2]) ?? 0 });
    }
    if (days.length === 0) return null;
    days.sort((a, b) => a.date.localeCompare(b.date));

    let longestStreak = 0;
    let run = 0;
    for (const d of days) {
      run = d.count > 0 ? run + 1 : 0;
      longestStreak = Math.max(longestStreak, run);
    }
    return {
      days,
      total: days.reduce((s, d) => s + d.count, 0),
      activeDays: days.filter((d) => d.count > 0).length,
      longestStreak,
    };
  } catch {
    return null;
  }
}
