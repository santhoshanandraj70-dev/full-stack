import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react';
import { ProjectModal } from './components/ProjectModal.tsx';
import { ProjectVisual } from './components/ProjectVisual.tsx';
import { StudioModal } from './components/StudioModal.tsx';
import { PortfolioPayload, PortfolioProject } from './types/portfolio.ts';

function safeExternalUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSkillCategory, setSelectedSkillCategory] = useState('All');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(
    null
  );
  const [studioOpen, setStudioOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [contactForm, setContactForm] = useState({
    senderName: '',
    senderEmail: '',
    subject: '',
    messageBody: '',
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactStatus, setContactStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const fetchPortfolio = useCallback(async () => {
    try {
      setLoadError(null);
      const response = await fetch('/api/portfolio');
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Unable to load portfolio data.');
      }
      const data = (await response.json()) as PortfolioPayload;
      setPortfolio(data);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load portfolio right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPortfolio();
  }, [fetchPortfolio]);

  const projects = portfolio?.projects ?? [];
  const skills = portfolio?.skills ?? [];
  const experiences = portfolio?.experiences ?? [];
  const profile = portfolio?.profile;

  const projectCategories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const skillCategories = useMemo(() => {
    const unique = Array.from(new Set(skills.map((s) => s.category)));
    return ['All', ...unique];
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (selectedSkillCategory === 'All') return skills;
    return skills.filter((s) => s.category === selectedSkillCategory);
  }, [skills, selectedSkillCategory]);

  const handleContactSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setContactStatus(null);
    setContactSubmitting(true);

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not deliver message.');
      }
      setContactForm({
        senderName: '',
        senderEmail: '',
        subject: '',
        messageBody: '',
      });
      setContactStatus({
        type: 'success',
        text: 'Thank you. Your inquiry has been stored and I will reply shortly.',
      });
    } catch (err) {
      setContactStatus({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to send message. Please try again.',
      });
    } finally {
      setContactSubmitting(false);
    }
  };

  const githubHref = profile ? safeExternalUrl(profile.githubUrl) : null;
  const linkedinHref = profile ? safeExternalUrl(profile.linkedinUrl) : null;

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-zinc-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-[#FAFAF9]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single text wordmark */}
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0"
          >
            {profile?.fullName || 'Santhosh Anandraj'}
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-zinc-600 md:flex"
          >
            <a
              href="#projects"
              className="transition-colors hover:text-zinc-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Projects
            </a>
            <a
              href="#skills"
              className="transition-colors hover:text-zinc-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Skills
            </a>
            <a
              href="#experience"
              className="transition-colors hover:text-zinc-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Experience
            </a>
            <a
              href="#contact"
              className="transition-colors hover:text-zinc-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          {/* Zone 3: 1 primary action + mobile drawer button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
            >
              Manage Portfolio
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 md:hidden"
            >
              {mobileNavOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-zinc-200 bg-white px-6 py-3 md:hidden"
          >
            <div className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
              <a
                href="#projects"
                onClick={() => setMobileNavOpen(false)}
                className="py-2 hover:text-zinc-900"
              >
                Projects
              </a>
              <a
                href="#skills"
                onClick={() => setMobileNavOpen(false)}
                className="py-2 hover:text-zinc-900"
              >
                Skills
              </a>
              <a
                href="#experience"
                onClick={() => setMobileNavOpen(false)}
                className="py-2 hover:text-zinc-900"
              >
                Experience
              </a>
              <a
                href="#contact"
                onClick={() => setMobileNavOpen(false)}
                className="py-2 hover:text-zinc-900"
              >
                Contact
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        {loadError && (
          <div className="mx-auto mt-6 max-w-6xl px-6">
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-700" />
                <span>{loadError}</span>
              </div>
              <button
                type="button"
                onClick={fetchPortfolio}
                className="rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-medium text-red-900 hover:bg-red-100"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Split-Screen Editorial Hero */}
        <section className="mx-auto max-w-6xl px-6 pt-12 pb-12 sm:pt-16 sm:pb-16">
          {loading ? (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <div className="h-4 w-56 animate-pulse rounded bg-zinc-200" />
                <div className="h-16 w-full animate-pulse rounded bg-zinc-200" />
                <div className="h-24 w-4/5 animate-pulse rounded bg-zinc-200" />
              </div>
              <div className="aspect-[4/3] animate-pulse rounded-2xl bg-zinc-200 lg:col-span-5" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="flex flex-col justify-between lg:col-span-7">
                  <div>
                    <p className="text-sm text-zinc-500">
                      <span>{profile?.location || 'Bengaluru, India'}</span>
                      <span aria-hidden="true" className="mx-2">
                        ·
                      </span>
                      <span>
                        {profile?.availability ||
                          'Available for engineering leadership'}
                      </span>
                    </p>

                    <h1
                      className="mt-5 text-balance font-bold tracking-tight text-zinc-900"
                      style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', lineHeight: 1.08 }}
                    >
                      {profile?.headline ||
                        'Full-Stack Systems & Product Engineer'}
                    </h1>

                    <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
                      {profile?.bio}
                    </p>
                  </div>

                  <div className="mt-10 flex flex-wrap items-center gap-6">
                    <a
                      href="#projects"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap"
                    >
                      <span>View Selected Work</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                    <a
                      href="#contact"
                      className="inline-flex min-h-11 items-center text-sm font-medium text-zinc-800 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-blue-600 hover:decoration-blue-600 whitespace-nowrap"
                    >
                      Start a Conversation
                    </a>
                    {githubHref && (
                      <a
                        href={githubHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-900 whitespace-nowrap"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {linkedinHref && (
                      <a
                        href={linkedinHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-900 whitespace-nowrap"
                      >
                        <span>LinkedIn</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="h-full min-h-[300px] overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100">
                    <ProjectVisual
                      imageUrl={
                        profile?.heroImageUrl ||
                        '/src/assets/images/hero_workspace_editorial_1796182964905.jpg'
                      }
                      title={profile?.fullName || 'Studio Workspace'}
                      category="Engineering Studio"
                      year="2026"
                      className="h-full w-full lg:h-full"
                    />
                  </div>
                </div>
              </div>

              {/* Full-Width 4-Column KPI Strip below the Hero Split */}
              <div className="mt-12 grid grid-cols-2 divide-y divide-zinc-200 border-y border-zinc-200 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                <div className="py-5 sm:pr-6">
                  <p className="font-mono text-2xl font-medium tabular-nums text-zinc-900 sm:text-3xl">
                    {String(profile?.yearsExperience ?? 5).padStart(2, '0')}+
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Years Engineering
                  </p>
                </div>
                <div className="py-5 pl-6 sm:px-6">
                  <p className="font-mono text-2xl font-medium tabular-nums text-zinc-900 sm:text-3xl">
                    {profile?.projectsShipped ?? 24}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Production Systems Shipped
                  </p>
                </div>
                <div className="py-5 sm:px-6">
                  <p className="font-mono text-2xl font-medium tabular-nums text-zinc-900 sm:text-3xl">
                    {profile?.openSourceStars ?? '1.8k'}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Open-Source Stars
                  </p>
                </div>
                <div className="py-5 pl-6 sm:pl-6">
                  <p className="font-mono text-2xl font-medium tabular-nums text-zinc-900 sm:text-3xl">
                    {String(projects.length).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Documented Case Studies
                  </p>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Editorial Section Divider Ribbon */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-b border-zinc-200 bg-white py-3"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 font-serif text-sm italic text-zinc-500">
            <span>Selected Works</span>
            <span>·</span>
            <span>PostgreSQL &amp; Express Architecture</span>
            <span>·</span>
            <span>Design Systems</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">Production Case Studies</span>
          </div>
        </div>

        {/* Selected Projects Bento Grid */}
        <section id="projects" className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-serif text-base italic text-zinc-500">
                01. Selected Engineering Work
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
                Systems &amp; Product Case Studies
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-zinc-100 p-1"
            >
              {projectCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === category
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-zinc-200 bg-white p-12 text-center">
              <p className="text-sm text-zinc-600">
                No projects found in this category yet.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
              {filteredProjects.map((project, index) => {
                const isLead = index === 0 && project.featured;
                return (
                  <article
                    key={project.id}
                    className={`group overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors hover:border-zinc-400 ${
                      isLead ? 'md:col-span-2' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className={`flex h-full w-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        isLead ? 'lg:grid lg:grid-cols-12' : ''
                      }`}
                    >
                      <div
                        className={`overflow-hidden bg-zinc-100 ${
                          isLead
                            ? 'aspect-[4/3] lg:col-span-7 lg:aspect-auto lg:h-full'
                            : 'aspect-[4/3] w-full'
                        }`}
                      >
                        <ProjectVisual
                          imageUrl={project.imageUrl}
                          title={project.title}
                          category={project.category}
                          year={project.year}
                          className="transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>

                      <div
                        className={`flex flex-1 flex-col justify-between p-6 sm:p-8 ${
                          isLead ? 'lg:col-span-5' : ''
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs text-zinc-500">
                            <span>{project.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {project.year}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{project.clientOrRole}</span>
                          </div>

                          <h3 className="mt-3 text-xl font-bold tracking-tight text-zinc-900 group-hover:text-blue-600 sm:text-2xl">
                            {project.title}
                          </h3>

                          <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                            {project.summary}
                          </p>
                        </div>

                        <div className="mt-6 border-t border-zinc-100 pt-5">
                          <p className="font-serif text-sm italic text-zinc-800">
                            {project.impactMetric}
                          </p>
                          <div className="mt-3 flex items-center justify-between gap-4">
                            <p className="truncate font-mono text-xs text-zinc-500">
                              {project.techStack.join(' · ')}
                            </p>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-900 group-hover:text-blue-600 whitespace-nowrap shrink-0">
                              <span>Case Study</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Technical Skills Matrix */}
        <section
          id="skills"
          className="border-t border-zinc-200 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 md:flex-row md:items-end">
              <div>
                <p className="font-serif text-base italic text-zinc-500">
                  02. Technical Stack
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
                  Core Engineering Capabilities
                </h2>
              </div>

              <div
                role="group"
                aria-label="Filter skills by domain"
                className="flex flex-wrap items-center gap-1 rounded-lg bg-zinc-100 p-1"
              >
                {skillCategories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedSkillCategory(category)}
                    className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selectedSkillCategory === category
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2">
              {filteredSkills.map((skill) => (
                <div
                  key={skill.id}
                  className="border-b border-zinc-100 pb-6"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <h3 className="text-base font-semibold text-zinc-900">
                        {skill.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {skill.category}
                        {skill.highlight ? ` · ${skill.highlight}` : ''}
                      </p>
                    </div>
                    <div className="shrink-0 text-right font-mono text-xs tabular-nums text-zinc-700">
                      <span className="font-medium text-zinc-900">
                        {skill.proficiency}%
                      </span>
                      <span className="mx-1.5 text-zinc-300">/</span>
                      <span className="text-zinc-500">
                        {skill.yearsUsed} yrs
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full bg-zinc-900 transition-all duration-300"
                      style={{ width: `${skill.proficiency}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Experience Timeline */}
        <section id="experience" className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <div className="border-b border-zinc-200 pb-8">
            <p className="font-serif text-base italic text-zinc-500">
              03. Career Track
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
              Engineering Experience
            </h2>
          </div>

          <div className="divide-y divide-zinc-200">
            {experiences.map((exp) => (
              <div
                key={exp.id}
                className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:gap-8"
              >
                <div className="md:col-span-4">
                  <p className="font-mono text-xs tabular-nums text-zinc-500">
                    {exp.period}
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold text-zinc-900">
                    {exp.role}
                  </h3>
                  <p className="mt-0.5 text-sm text-zinc-600">
                    {exp.organization} · {exp.location}
                  </p>
                </div>
                <div className="md:col-span-8">
                  <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
                    {exp.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Inquiry Section */}
        <section
          id="contact"
          className="border-t border-zinc-200 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-serif text-base italic text-zinc-500">
                04. Direct Inquiry
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
                Let&apos;s build something durable.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-600 sm:text-base">
                Available for full-stack architecture reviews, product
                engineering engagements, and technical advisory. Messages go
                directly to my PostgreSQL inbox.
              </p>

              <div className="mt-8 space-y-3 border-t border-zinc-200 pt-6 text-sm">
                <p className="text-zinc-500">
                  Direct Email:{' '}
                  <a
                    href={`mailto:${profile?.email || 'santhoshanandraj70@gmail.com'}`}
                    className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 hover:text-blue-600"
                  >
                    {profile?.email || 'santhoshanandraj70@gmail.com'}
                  </a>
                </p>
                <p className="text-zinc-500">
                  Base:{' '}
                  <span className="font-medium text-zinc-900">
                    {profile?.location || 'Bengaluru, India'}
                  </span>
                </p>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="space-y-5 rounded-2xl border border-zinc-200 bg-[#FAFAF9] p-6 sm:p-8 lg:col-span-7"
            >
              {contactStatus && (
                <div
                  role="status"
                  className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm ${
                    contactStatus.type === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-red-200 bg-red-50 text-red-900'
                  }`}
                >
                  {contactStatus.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-700" />
                  )}
                  <span>{contactStatus.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-zinc-700"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    required
                    value={contactForm.senderName}
                    onChange={(e) =>
                      setContactForm((c) => ({
                        ...c,
                        senderName: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                    placeholder="Ada Lovelace"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-zinc-700"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={contactForm.senderEmail}
                    onChange={(e) =>
                      setContactForm((c) => ({
                        ...c,
                        senderEmail: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                    placeholder="ada@analyticalengine.org"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-medium text-zinc-700"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  required
                  value={contactForm.subject}
                  onChange={(e) =>
                    setContactForm((c) => ({ ...c, subject: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                  placeholder="Project collaboration or engineering role"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-body"
                  className="block text-xs font-medium text-zinc-700"
                >
                  Project Details or Message
                </label>
                <textarea
                  id="contact-body"
                  required
                  rows={4}
                  value={contactForm.messageBody}
                  onChange={(e) =>
                    setContactForm((c) => ({
                      ...c,
                      messageBody: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                  placeholder="Share timeline, scope, or technical goals..."
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={contactSubmitting}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50 whitespace-nowrap"
                >
                  <span>
                    {contactSubmitting ? 'Sending...' : 'Send Inquiry'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-zinc-200 bg-[#FAFAF9]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()}{' '}
            {profile?.fullName || 'Santhosh Anandraj'}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#projects" className="hover:text-zinc-900">
              Projects
            </a>
            <a href="#skills" className="hover:text-zinc-900">
              Skills
            </a>
            <a href="#experience" className="hover:text-zinc-900">
              Experience
            </a>
            <a href="#contact" className="hover:text-zinc-900">
              Contact
            </a>
          </div>
        </div>
      </footer>

      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />

      <StudioModal
        isOpen={studioOpen}
        onClose={() => setStudioOpen(false)}
        profile={profile ?? null}
        projects={projects}
        skills={skills}
        onDataChanged={fetchPortfolio}
      />
    </div>
  );
}
