import { Mic2, Quote } from 'lucide-react';
import Container from '../layout/Container';
import SectionHeading from '../ui/SectionHeading';

export default function Speaker() {
  return <section className="section speaker" id="speaker"><Container>
    <SectionHeading eyebrow="THE SPEAKER" title="Meet Your Speaker." />
    <div className="speaker-layout"><div className="speaker-image"><div className="portrait-placeholder"><span>MC</span><p>SPEAKER<br/>PORTRAIT</p></div><div className="speaker-accent">FEATURED SESSION</div></div>
    <div className="speaker-copy"><Quote className="quote-icon"/><p className="speaker-topic-label">FEATURED TOPIC</p><h3>Handling Backlash<br/>and Negative Feedback.</h3><div className="speaker-name"><Mic2/><div><span>YOUR SPEAKER</span><strong>Mwinasa Chifwaila</strong></div></div></div></div>
  </Container></section>;
}
