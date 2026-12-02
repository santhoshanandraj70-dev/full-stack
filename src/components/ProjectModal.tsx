import { useEffect } from 'react';
import { ArrowUpRight, Code2, X } from 'lucide-react';
import { PortfolioProject } from '../types/portfolio.ts';
import { ProjectVisual } from './ProjectVisual.tsx';

interface ProjectModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

function safeHref(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const validLiveUrl = safeHref(project.liveUrl);
  const validRepoUrl = safeHref(project.repoUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-200 bg-white/95 px-6 py-4 backdrop-blur-xs">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{project.year}</span>
            <span aria-hidden="true">·</span>
            <span>{project.clientOrRole}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-900 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
            <ProjectVisual
              imageUrl={project.imageUrl}
              title={project.title}
              category={project.category}
              year={project.year}
              className="h-full w-full"
            />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2
                id="project-modal-title"
                className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl"
              >
                {project.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-zinc-600">
                {project.summary}
              </p>

              <div className="mt-6 border-t border-zinc-200 pt-6">
                <h3 className="text-sm font-semibold text-zinc-900">
                  System Architecture & Implementation
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {project.architectureNotes}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between space-y-6 border-t border-zinc-200 pt-6 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-medium text-zinc-500">
                    Measured Outcome
                  </p>
                  <p className="mt-1 font-serif text-lg italic text-zinc-900">
                    {project.impactMetric}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-zinc-500">
                    Technology Stack
                  </p>
                  <p className="mt-1.5 font-mono text-xs leading-relaxed text-zinc-700">
                    {project.techStack.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                {validLiveUrl && (
                  <a
                    href={validLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap"
                  >
                    <span>Visit Live Deployment</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {validRepoUrl && (
                  <a
                    href={validRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-900 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap"
                  >
                    <Code2 className="h-4 w-4" />
                    <span>Inspect Repository</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
