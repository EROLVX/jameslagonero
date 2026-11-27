import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import TechStack from "@/components/TechStack";
import Projects from "@/components/Projects";
import Testimonials from "@/components/Testimonials";
import Credentials from "@/components/Credentials";
import GitHubActivity from "@/components/GitHubActivity";
import ContactFooter from "@/components/ContactFooter";
import Reveals from "@/components/Reveals";
import Tour from "@/components/Tour";
import { site, hasTestimonials, hasCredentials } from "@/content/site";
import { getContributions } from "@/lib/github";

/**
 * Page order, banner to footer. Each section lives in /components; all text lives in /content/site.ts.
 * Proof first (projects), then trust (kind words, experience & credentials, GitHub activity), then contact.
 */
export default async function Home() {
  // Fetched on the server and refreshed once a day; null hides the section.
  const github = await getContributions(site.github);

  // Optional sections only show when they have real content, so numbers follow what's on the page.
  let n = 4; // 01 About … 04 Projects
  const pad = (x: number) => String(x).padStart(2, "0");
  const testimonialsIndex = hasTestimonials ? pad(++n) : "";
  const credentialsIndex = hasCredentials ? pad(++n) : "";
  const githubIndex = github ? pad(++n) : "";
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
        {hasTestimonials && <Testimonials index={testimonialsIndex} />}
        {hasCredentials && <Credentials index={credentialsIndex} />}
        {github && <GitHubActivity index={githubIndex} username={site.github} data={github} />}
        <ContactFooter index={contactIndex} />
      </main>
      <Reveals />
      <Tour />
    </>
  );
}
