import { useEffect, useState } from 'react';
import { CalendarDays, Clock3, MonitorPlay, TicketCheck } from 'lucide-react';
import Container from '../layout/Container';
import SectionHeading from '../ui/SectionHeading';
import { EVENT } from '../../constants/eventDetails';

function getTimeRemaining(targetTime) {
  const totalMilliseconds = Math.max(targetTime - Date.now(), 0);
  const totalSeconds = Math.floor(totalMilliseconds / 1000);

  return {
    totalMilliseconds,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function Countdown() {
  const [remaining, setRemaining] = useState(() => {
    if (!EVENT.startDateTime) return null;
    const targetTime = new Date(EVENT.startDateTime).getTime();
    return Number.isFinite(targetTime) ? getTimeRemaining(targetTime) : null;
  });

  useEffect(() => {
    if (!EVENT.startDateTime) return undefined;

    const targetTime = new Date(EVENT.startDateTime).getTime();
    if (!Number.isFinite(targetTime) || targetTime <= Date.now()) return undefined;

    const intervalId = window.setInterval(() => {
      const next = getTimeRemaining(targetTime);
      setRemaining(next);
      if (next.totalMilliseconds === 0) window.clearInterval(intervalId);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <div className="event-countdown" role="group" aria-label="Countdown to the event">
      <div className="countdown-heading">
        <p>COUNTDOWN</p>
        <h3>Until we go live</h3>
      </div>
      {remaining === null ? (
        <p className="countdown-message">Countdown unavailable.</p>
      ) : remaining.totalMilliseconds === 0 ? (
        <p className="countdown-message">THE EVENT HAS STARTED!</p>
      ) : (
        <div className="countdown-timer">
          {[
            ['Days', remaining.days],
            ['Hours', remaining.hours],
            ['Minutes', remaining.minutes],
            ['Seconds', remaining.seconds],
          ].map(([label, value]) => (
            <div className="countdown-unit" key={label}>
              <strong>{String(value).padStart(2, '0')}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function EventDetails() {
  const items = [
    [CalendarDays, 'DATES', EVENT.dateShort],
    [Clock3, 'TIME', EVENT.time],
    [MonitorPlay, 'VENUE', EVENT.venue],
    [TicketCheck, 'REGISTRATION FEE', 'FREE REGISTRATION'],
  ];

  return (
    <section className="section details" id="details">
      <Container>
        <SectionHeading
          eyebrow="EVENT DETAILS"
          title="Everything You Need to Know."
        />
        <div className="details-layout">
          <div className="details-main">
            <p>THE EVENT</p>
            <h3>{EVENT.name}</h3>
            <span className="details-free">{EVENT.fee}</span>
            <p className="details-cost">No registration fee</p>
          </div>
          <div className="details-grid">
            {items.map(([Icon, label, value]) => (
              <article key={label}>
                <Icon />
                <div>
                  <p>{label}</p>
                  <h4>{value}</h4>
                </div>
              </article>
            ))}
          </div>
        </div>
        <Countdown />
      </Container>
    </section>
  );
}
