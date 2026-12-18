const toLabel = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
};

// Format a schedule entry ("08:00"/"17:00") as "8:00 AM - 5:00 PM", or "Closed" for null days
export const formatHours = (times: { open: string; close: string } | null) =>
  times ? `${toLabel(times.open)} - ${toLabel(times.close)}` : 'Closed';
