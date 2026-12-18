import './globals.css';
import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ScrollReveal from '../components/ScrollReveal';

export const metadata = {
  title: 'Blood Link | Blood Donor and Emergency Connect',
  description: 'Find blood donors quickly and connect during emergencies.'
};

export default function RootLayout({ children }) {
  return <html lang="en" data-scroll-behavior="smooth"><body><AuthProvider><Navbar /><main>{children}</main><Footer /><ScrollReveal /></AuthProvider></body></html>;
}
