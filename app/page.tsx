import Image from "next/image";
import screenshot from "./eidolon.webp";
import { Mail, Network } from "lucide-react";
import {
  siC,
  siCplusplus,
  siCss,
  siDiscord,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siLinux,
  siPython,
  siRust,
  type SimpleIcon,
} from "simple-icons";
import HeroPunch from "./hero-punch";
import ThemeToggle from "./theme-toggle";

const sections = [
  "Hero",
  "About",
  "Skills",
  "Projects",
  "Experience",
  "Contact",
];
const skills = [
  siGit,
  siJavascript,
  siPython,
  siRust,
  siC,
  siCplusplus,
  siLinux,
  siHtml5,
  siCss,
  null,
];

function Icon({ icon, size = 22 }: { icon: SimpleIcon; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d={icon.path} />
    </svg>
  );
}

function Socials() {
  return (
    <div className="socials flex gap-3">
      <a href="https://github.com/nullbenz" aria-label="GitHub">
        <Icon icon={siGithub} />
      </a>
      <a href="https://linkedin.com/in/shakti-singh1011" aria-label="LinkedIn">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="26"
          height="26"
          fill="currentColor"
        >
          <path d="M5.2 3.4a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4ZM3.3 9.4h3.8v11.2H3.3V9.4Zm6.2 0h3.6v1.5h.05a3.95 3.95 0 0 1 3.55-1.95c3.8 0 4.5 2.5 4.5 5.75v5.9h-3.8v-5.24c0-1.25-.02-2.86-1.75-2.86s-2.02 1.36-2.02 2.77v5.33H9.5V9.4Z" />
        </svg>
      </a>
      <a href="https://discord.com/users/shaktii0_0" aria-label="Discord">
        <Icon icon={siDiscord} />
      </a>
      <a href="mailto:itsmeshaktii@gmail.com" aria-label="Email">
        <Mail size={24} />
      </a>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="wrap flex items-center justify-between">
        <nav aria-label="Sections">
          {sections.map((name) => (
            <a key={name} href={"#" + name.toLowerCase()}>
              {name}
            </a>
          ))}
        </nav>
        <ThemeToggle />
      </header>
      <main>
        <HeroPunch>
          <section tabIndex={-1} id="hero">
            <div className="hero-content">
              <h1 className="display-heading">
                shakti <span>singh</span>
              </h1>
              <p>I build Linux tools and explore cybersecurity.</p>
              <p>
                With <a href="#projects">Eidolon</a>, you can check Hyprland
                changes before applying them.
              </p>
              <Socials />
            </div>
          </section>
          <section tabIndex={-1} id="about">
            <div className="about-content">
              <h2 className="display-heading">About</h2>
              <p>
                I wanted to understand how things break, so I could learn how to
                fix them and make them even better.
              </p>
              <p>
                That curiosity brought me to cybersecurity. I also like drawing,
                anime and music.
              </p>
            </div>
          </section>
          <section id="skills" tabIndex={-1}>
            <div className="skills-content">
              <h2 className="display-heading">Skills</h2>
              <ul>
                {skills.map((icon) => {
                  const name =
                    icon === siHtml5 ? "HTML" : (icon?.title ?? "Networking");
                  return (
                    <li key={name}>
                      {icon ? (
                        <Icon icon={icon} size={34} />
                      ) : (
                        <Network size={34} />
                      )}
                      <span>{name}</span>
                      {icon === siRust && <small>learning</small>}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
          <section id="projects" tabIndex={-1}>
            <div className="projects-content">
              <h2 className="display-heading">Projects</h2>
              <article>
                <Image
                  src={screenshot}
                  alt="Eidolon terminal showing setup checks and a configuration diff"
                  unoptimized
                />
                <div>
                  <span>01</span>
                  <h3>
                    Eidolon{" "}
                    <a
                      aria-label="Eidolon on GitHub"
                      href="https://github.com/nullbenz/eidolon"
                    >
                      <Icon icon={siGithub} size={26} />
                    </a>
                  </h3>
                  <p>
                    Edit a temporary copy of your Hyprland configuration.
                    Eidolon checks it against your machine and shows exactly
                    what would change before you apply it.
                  </p>
                </div>
              </article>
            </div>
          </section>
        </HeroPunch>
        <section id="experience">
          <h2 className="display-heading">Experience</h2>
          <ul>
            <li>
              <h3>Linux tooling</h3>
              <p>
                Built <a href="https://github.com/nullbenz/eidolon">Eidolon</a>{" "}
                to distinguish verified configuration issues from likely
                problems and unknowns.
              </p>
            </li>
          </ul>
        </section>
        <section id="contact">
          <h2 className="display-heading">Contact</h2>
          <form>
            <label>
              Name
              <input autoComplete="name" name="name" />
            </label>
            <label>
              Email
              <input type="email" autoComplete="email" name="email" />
            </label>
            <label>
              Message
              <textarea rows={5} name="message" />
            </label>
            <button disabled type="submit">
              Submit
            </button>
          </form>
          <Socials />
        </section>
      </main>
    </>
  );
}
