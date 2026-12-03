import { Blocks, Compass, TrendingUp } from 'lucide-react';
import Container from '../layout/Container';
import SectionHeading from '../ui/SectionHeading';

const cards = [
  {n:'01', icon:Blocks, title:'BUILD', text:'Learn how to establish a strong and recognisable social media image.'},
  {n:'02', icon:Compass, title:'POSITION', text:'Understand how to position yourself or your organisation professionally online.'},
  {n:'03', icon:TrendingUp, title:'GROW', text:'Learn how to turn visibility, engagement and followers into meaningful opportunities and customers.'},
];

export default function About() {
  return <section className="section about" id="about"><Container>
    <SectionHeading eyebrow="WHY ATTEND" title="Visibility Is More Than Being Seen." text="Thank you for your interest in The Visibility Masterclass! This two-day online masterclass equips individuals, business owners, NGOs and churches with practical knowledge on building a strong social media presence, managing online reputation and turning followers into customers." />
    <div className="about-grid">{cards.map(({n,icon:Icon,title,text}) => <article className="about-card" key={title}><div className="card-top"><span>{n}</span><Icon /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
  </Container></section>;
}
