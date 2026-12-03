import Container from '../layout/Container';
import SectionHeading from '../ui/SectionHeading';
import { organisers } from '../../constants/eventDetails';

export default function Organisers() {
  return <section className="section organisers"><Container><SectionHeading eyebrow="COLLABORATING TO CREATE IMPACT" title="Powered By." /><div className="organiser-grid">{organisers.map((name,index) => <article key={name}><div className="logo-placeholder">LOGO {index+1}</div><h3>{name}</h3></article>)}</div></Container></section>;
}
