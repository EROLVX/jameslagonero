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
import { hasCertifications, hasExperience } from "@/content/site";

/** Page order, banner to footer. Each section lives in /components; all text lives in /content/site.ts. */
export default function Home() {
  // Certifications / Experience only show once they have real entries (see content/site.ts),
  // so section numbers are counted from what's actually on the page.
  let n = 4; // 01 About … 04 Selected work
  const pad = (x: number) => String(x).padStart(2, "0");
  const certIndex = hasCertifications ? pad(++n) : "";
  const expIndex = hasExperience ? pad(++n) : "";
  const contactIndex = pad(++n);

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
        {hasCertifications && <Certifications index={certIndex} />}
        {hasExperience && <Experience index={expIndex} />}
        <ContactFooter index={contactIndex} />
      </main>
      <Reveals />
    </>
  );
}
