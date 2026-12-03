import { ArrowDownRight, CalendarDays, Clock3, MonitorPlay, Sparkles } from 'lucide-react';
import Button from '../ui/Button';
import Container from '../layout/Container';
import { EVENT } from '../../constants/eventDetails';

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
      <Container className="hero-grid">
        <div className="hero-copy">
          <p className="hero-kicker"><Sparkles size={16}/> TWO-DAY ONLINE MASTERCLASS</p>
          <h1>THE <span>VISIBILITY</span><br/>MASTERCLASS</h1>
          <p className="hero-tagline">Learn. Position. Grow.</p>
          <p className="hero-intro">Build a strong social media presence, manage your online reputation and turn followers into customers.</p>
          <div className="hero-actions"><Button href="#registration">Register for Free</Button><Button href="#about" variant="outline">Explore the Masterclass <ArrowDownRight size={18}/></Button></div>
        </div>
        <div className="hero-panel">
          <div className="panel-label">MASTERCLASS / 2026</div>
          <div className="hero-number">16<span>—17</span></div>
          <p className="month">DECEMBER</p>
          <div className="hero-facts">
            <div><CalendarDays/><span><b>DATES</b>{EVENT.dates}</span></div>
            <div><Clock3/><span><b>TIME</b>{EVENT.time}</span></div>
            <div><MonitorPlay/><span><b>VENUE</b>{EVENT.venue}</span></div>
          </div>
          <div className="free-pill">FREE REGISTRATION</div>
        </div>
      </Container>
    </section>
  );
}
