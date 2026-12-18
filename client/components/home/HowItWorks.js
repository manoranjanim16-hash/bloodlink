const steps = [
  ['01', 'Register', 'Create a profile and share your blood group and location.'],
  ['02', 'Find or request', 'Search for compatible donors or post an urgent request.'],
  ['03', 'Connect and donate', 'Coordinate directly and work with healthcare professionals.']
];

export default function HowItWorks() {
  return <section className="section"><div className="section-heading"><span className="eyebrow">A simple way to help</span><h2>How Blood Link works</h2><p>Three thoughtful steps bring donors and people in need closer together.</p></div><div className="steps-grid">{steps.map(([number, title, detail], index) => <article className="step-card reveal" key={number}><span className="step-number">{number}</span><div className="step-icon">{['✦', '⌕', '♡'][index]}</div><h3>{title}</h3><p>{detail}</p></article>)}</div></section>;
}
