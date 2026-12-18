import Link from 'next/link';

export default function Hero() {
  return <section className="hero"><div className="hero-content"><span className="eyebrow">Blood donor and emergency connect platform</span><h1>Every drop<br /><span>connects a life.</span></h1><p>Find a willing blood donor or raise an emergency request. A simple connection can make a meaningful difference.</p><div className="hero-actions"><Link className="button button-light" href="/find-donors">Find a Donor <span aria-hidden="true">→</span></Link><Link className="button button-glass" href="/emergency">Emergency Request</Link></div><div className="hero-trust">A community built around care, connection, and timely support.</div></div><div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div><div className="floating-drop">♥</div><div className="float-caption">Give blood. Share hope.</div></div></section>;
}
