import { UserRound, BriefcaseBusiness, Rocket, HeartHandshake, Church, Clapperboard, Users, GraduationCap } from 'lucide-react';
import Container from '../layout/Container';
import SectionHeading from '../ui/SectionHeading';

const audience = [
  ['Individuals','For people ready to elevate their personal brand.',UserRound],['Business Owners','For brands that need stronger online credibility.',BriefcaseBusiness],['Entrepreneurs','For startup founders building visibility and trust.',Rocket],['NGOs','For organisations seeking meaningful engagement.',HeartHandshake],['Churches','For ministries growing their digital reach.',Church],['Content Creators','For creators and influencers growing influence.',Clapperboard],['Professionals','For employees strengthening their professional presence.',Users],['Students','For students preparing for future opportunities.',GraduationCap],
];

export default function Audience() {
  return <section className="section audience"><Container><SectionHeading eyebrow="WHO SHOULD ATTEND" title="This Masterclass Is For You." /><div className="audience-grid">{audience.map(([title,text,Icon]) => <article key={title}><Icon/><h3>{title}</h3><p>{text}</p></article>)}</div></Container></section>;
}
