import React from 'react';
import Hero from '../components/Hero';
import Stats from './Stats';
import Partners from './Partners';
import WhyChoose from './WhyChoose';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <div>
      <Hero />
      <Stats />
      <Partners />
      <WhyChoose />
      <Footer />
      {/* You can add more homepage content here */}
    </div>
  );
}
