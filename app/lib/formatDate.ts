const formatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Brazzaville",
});

export const formatDate = (date: Date) => formatter.format(date);
