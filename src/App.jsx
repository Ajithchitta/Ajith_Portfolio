import Hero, { Nav } from './components/Hero.jsx';
import { About, NameBand, Experience, Projects, Skills, Writing, Testimonials, Contact } from './components/Sections.jsx';
import PipDock from './components/PipDock.jsx';

export default function App() {
  return (
    <>
      <a className="skip-link" href="#about">Skip to content</a>
      <div className="paper-texture" aria-hidden="true" />
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <NameBand />
        <Experience />
        <Testimonials />
        <Projects />
        <Skills />
        <Writing />
        <Contact />
      </main>
      <PipDock />
    </>
  );
}
