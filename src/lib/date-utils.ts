export function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function today(): string {
  return toISODate(new Date());
}

export function getCurrentWeekDays(): { date: string; dayName: string; isToday: boolean }[] {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));

  const days: { date: string; dayName: string; isToday: boolean }[] = [];
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const todayStr = toISODate(now);

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push({
      date: toISODate(d),
      dayName: names[i],
      isToday: toISODate(d) === todayStr,
    });
  }
  return days;
}

export function formatDate(iso: string): string {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
