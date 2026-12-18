import Hero from '../components/home/Hero';
import LiveStats from '../components/home/LiveStats';
import QuickSearch from '../components/home/QuickSearch';
import HowItWorks from '../components/home/HowItWorks';
import CompatibilityChart from '../components/home/CompatibilityChart';
import UrgentRequests from '../components/home/UrgentRequests';
import CallToAction from '../components/home/CallToAction';

export default function Home() {
  return <><Hero /><LiveStats /><div className="home-search-wrap"><QuickSearch /></div><HowItWorks /><CompatibilityChart /><UrgentRequests /><section className="section why-section"><div className="section-heading"><span className="eyebrow">Why donate?</span><h2>Your willingness can make a difference</h2><p>Blood donation supports essential care including planned procedures, treatment for serious illness, and emergency care. A healthy adult donor's eligibility and donation frequency should always be assessed by qualified healthcare professionals.</p></div><div className="why-points"><article className="card"><strong>Give back</strong><p>Offer a practical way to support patients and families in your community.</p></article><article className="card"><strong>Be prepared</strong><p>Keep your donor profile current so people can find accurate information.</p></article><article className="card"><strong>Donate safely</strong><p>Follow the advice of trained collection staff and your healthcare team.</p></article></div></section><CallToAction /></>;
}
