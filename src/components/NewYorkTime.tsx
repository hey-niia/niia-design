import { useEffect, useState } from "react";

const format = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
});

/** "3:42 PM": the time in New York now, whatever the visitor's time zone. */
export default function NewYorkTime() {
  const [now, setNow] = useState(() => format.format(new Date()));

  // Checked every second so it turns with the minute; React only re-renders
  // when the text actually changes.
  useEffect(() => {
    const id = window.setInterval(() => setNow(format.format(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);

  return <span className="tabular-nums">{now}</span>;
}
