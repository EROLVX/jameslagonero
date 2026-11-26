import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import TechStack from "@/components/TechStack";
import Projects from "@/components/Projects";
import Certifications from "@/components/Certifications";
import Experience from "@/components/Experience";
import ContactFooter from "@/components/ContactFooter";
import Reveals from "@/components/Reveals";

/** Page order, banner to footer. Each section lives in /components; all text lives in /content/site.ts. */
export default function Home() {
  return (
    <>
      <Nav />
      <main>
        {/* Hero is sticky inside this wrapper, so About slides over it, then both scroll on. */}
        <div className="relative">
          <Hero />
          <About />
        </div>
        <Skills />
        <TechStack />
        <Projects />
        <Certifications />
        <Experience />
        <ContactFooter />
      </main>
      <Reveals />
    </>
  );
}
