import { ArrowUp } from 'lucide-react';
import { EVENT, organisers } from '../../constants/eventDetails';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div><p className="footer-brand">THE VISIBILITY MASTERCLASS</p><p className="footer-tagline">{EVENT.tagline}</p></div>
        <div><b>{EVENT.dates}</b><p>{EVENT.time}<br/>Online via Google Meet<br/>Registration: {EVENT.fee}</p></div>
        <div><b>Organised by</b>{organisers.map(({ name }) => <p key={name}>{name}</p>)}</div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 The Visibility Masterclass</span>
        <div><a href="#home">Home</a><a href="#about">About</a><a href="#registration">Registration</a></div>
        <a className="back-top" href="#home" aria-label="Back to top"><ArrowUp /></a>
      </div>
    </footer>
  );
}
