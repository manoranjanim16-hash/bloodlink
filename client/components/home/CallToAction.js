import Link from 'next/link';

export default function CallToAction() {
  return <section className="cta-banner"><div><span className="eyebrow">Be part of the connection</span><h2>Ready to save a life?</h2><p>Join a caring community of donors and people ready to help.</p></div><Link className="button button-light" href="/register">Register today <span aria-hidden="true">→</span></Link></section>;
}
