import Link from 'next/link';

export default function Footer() {
  return <footer className="footer"><div className="footer-inner">
    <div><Link className="brand footer-brand" href="/"><span className="brand-drop">♥</span><span>Blood<span>Link</span></span></Link><p>Connecting willing donors with people in need.</p></div>
    <div><strong>Explore</strong><Link href="/about">About</Link><Link href="/find-donors">Find donors</Link><Link href="/emergency">Emergency requests</Link></div>
    <div><strong>Contact</strong><span>Contact details coming from your local care team.</span></div>
  </div><p className="medical-note">Hospitals must test and crossmatch all blood before transfusion.</p></footer>;
}
