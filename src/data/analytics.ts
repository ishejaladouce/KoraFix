// SAMPLE DATA for the admin charts.
// Replace with real numbers from the backend and Vercel Analytics once KoFi is live.

export type Point = { label: string; value: number };

export const visitorsLast14Days: Point[] = [
  { label: "Dec 1", value: 38 },
  { label: "Dec 2", value: 45 },
  { label: "Dec 3", value: 41 },
  { label: "Dec 4", value: 56 },
  { label: "Dec 5", value: 63 },
  { label: "Dec 6", value: 49 },
  { label: "Dec 7", value: 52 },
  { label: "Dec 8", value: 71 },
  { label: "Dec 9", value: 78 },
  { label: "Dec 10", value: 69 },
  { label: "Dec 11", value: 84 },
  { label: "Dec 12", value: 92 },
  { label: "Dec 13", value: 88 },
  { label: "Dec 14", value: 104 },
];

export const jobsPerWeek: Point[] = [
  { label: "Nov 2", value: 6 },
  { label: "Nov 9", value: 9 },
  { label: "Nov 16", value: 8 },
  { label: "Nov 23", value: 13 },
  { label: "Nov 30", value: 15 },
  { label: "Dec 7", value: 19 },
];

export const moneyPerWeek: Point[] = [
  { label: "Nov 2", value: 145000 },
  { label: "Nov 9", value: 212000 },
  { label: "Nov 16", value: 198000 },
  { label: "Nov 23", value: 286000 },
  { label: "Nov 30", value: 341000 },
  { label: "Dec 7", value: 402000 },
];

export const topServices: Point[] = [
  { label: "Fix a leaking tap", value: 18 },
  { label: "Unblock a drain", value: 14 },
  { label: "Install a socket", value: 11 },
  { label: "Paint a room", value: 8 },
  { label: "Replace broken tiles", value: 5 },
];

export const busiestAreas: Point[] = [
  { label: "Kimironko", value: 21 },
  { label: "Remera", value: 17 },
  { label: "Kicukiro", value: 13 },
  { label: "Kacyiru", value: 9 },
  { label: "Nyamirambo", value: 6 },
];

export const sum = (data: Point[]) => data.reduce((total, point) => total + point.value, 0);