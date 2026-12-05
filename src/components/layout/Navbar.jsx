import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const links = [['Home','home'],['About','about'],['Event Details','details'],['Speaker','speaker'],['Registration','registration']];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <nav className="container nav-inner" aria-label="Main navigation">
        <a className="brand" href="#home" aria-label="The Visibility Masterclass home">
          <span>THE VISIBILITY<br/><b>MASTERCLASS</b></span>
          {/* <span className="brand-mark">VM</span><span>THE VISIBILITY<br/><b>MASTERCLASS</b></span> */}
        </a>
        <button className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">
          {open ? <X /> : <Menu />}
        </button>
        <div className={`nav-links ${open ? 'open' : ''}`}>
          {links.map(([label, id]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{label}</a>)}
          <a className="nav-cta" href="#registration" onClick={() => setOpen(false)}>Register Now</a>
        </div>
      </nav>
    </header>
  );
}
