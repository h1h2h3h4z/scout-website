/** Activity date status for badges */
export function getActivityStatus(dateStr) {
  if (!dateStr) return 'unknown';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'unknown';
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const activityDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (activityDay.getTime() === today.getTime()) return 'today';
  if (activityDay > today) return 'upcoming';
  return 'past';
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const activityDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((activityDay - today) / (1000 * 60 * 60 * 24));
}

export function mapsUrl(location) {
  if (!location?.trim()) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.trim())}`;
}

export function buildIcsEvent({ title, description, date, location }) {
  const start = new Date(date);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kashaf Scout//Activities//AR',
    'BEGIN:VEVENT',
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${(title || 'Scout Activity').replace(/\n/g, ' ')}`,
    description ? `DESCRIPTION:${description.replace(/\n/g, '\\n')}` : null,
    location ? `LOCATION:${location.replace(/\n/g, ' ')}` : null,
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);
  return lines.join('\r\n');
}

export function downloadIcs(activity) {
  const ics = buildIcsEvent(activity);
  if (!ics) return false;
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `activity-${activity.id || 'event'}.ics`;
  a.click();
  URL.revokeObjectURL(url);
  return true;
}

export async function shareActivity(activity, url) {
  if (navigator.share) {
    try {
      await navigator.share({ title: activity.title, text: activity.description, url });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}

export function getRelatedActivities(activities, current, limit = 3) {
  if (!activities?.length || !current) return [];
  const cat = current.category || 'عام';
  return activities
    .filter((a) => a.id !== current.id)
    .sort((a, b) => {
      const aMatch = (a.category || 'عام') === cat ? 1 : 0;
      const bMatch = (b.category || 'عام') === cat ? 1 : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
      return new Date(b.date) - new Date(a.date);
    })
    .slice(0, limit);
}
