import { CalendarDays, Clock3, MonitorPlay, TicketCheck, MapPin, Link } from 'lucide-react';
import Container from '../layout/Container';
import SectionHeading from '../ui/SectionHeading';
import { EVENT } from '../../constants/eventDetails';

export default function EventDetails() {
  const items = [[CalendarDays,'DATES',EVENT.dateShort],[Clock3,'TIME',EVENT.time],[MonitorPlay,'VENUE',EVENT.venue],[TicketCheck,'REGISTRATION FEE','FREE REGISTRATION']];
  return <section className="section details" id="details"><Container>
    <SectionHeading eyebrow="EVENT DETAILS" title="Everything You Need to Know." />
    <div className="details-layout">
      <div className="details-main"><p>THE EVENT</p><h3>{EVENT.name}</h3><span className="details-free">{EVENT.fee}</span><p className="details-cost">No registration fee</p></div>
      <div className="details-grid">{items.map(([Icon,label,value]) => <article key={label}><Icon/><div><p>{label}</p><h4>{value}</h4></div></article>)}</div>
    </div>
    <div className="meeting-note"><MapPin/><p><b>Meeting link</b><span>Shared after registration.</span></p><Link/></div>
  </Container></section>;
}
