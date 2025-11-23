import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import ActiveBounties from '@/components/ActiveBounties';
import Features from '@/components/Features';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-black">
      <Navigation />
      <Hero />
      <ActiveBounties />
      <Features />
      <Footer />
    </div>
  );
}
