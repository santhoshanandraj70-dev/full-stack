import { FormEvent, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  LogOut,
  Mail,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { auth, googleAuthProvider } from '../lib/firebase.ts';
import {
  AuthenticatedUser,
  ContactMessage,
  PortfolioProfile,
  PortfolioProject,
  PortfolioSkill,
} from '../types/portfolio.ts';

interface StudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PortfolioProfile | null;
  projects: PortfolioProject[];
  skills: PortfolioSkill[];
  onDataChanged: () => Promise<void>;
}

type StudioTab = 'projects' | 'skills' | 'profile' | 'inbox';

interface ProjectFormState {
  id: number | null;
  title: string;
  category: string;
  year: string;
  clientOrRole: string;
  summary: string;
  architectureNotes: string;
  impactMetric: string;
  techStack: string;
  imageUrl: string;
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
}

const EMPTY_PROJECT_FORM: ProjectFormState = {
  id: null,
  title: '',
  category: 'Full-Stack',
  year: String(new Date().getFullYear()),
  clientOrRole: 'Lead Engineer',
  summary: '',
  architectureNotes: '',
  impactMetric: '',
  techStack: 'React, TypeScript, Express, PostgreSQL',
  imageUrl: '',
  liveUrl: '',
  repoUrl: '',
  featured: false,
};

interface SkillFormState {
  id: number | null;
  name: string;
  category: string;
  proficiency: number;
  yearsUsed: number;
  highlight: string;
}

const EMPTY_SKILL_FORM: SkillFormState = {
  id: null,
  name: '',
  category: 'Frontend',
  proficiency: 90,
  yearsUsed: 3,
  highlight: '',
};

export function StudioModal({
  isOpen,
  onClose,
  profile,
  projects,
  skills,
  onDataChanged,
}: StudioModalProps) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [sessionUser, setSessionUser] = useState<AuthenticatedUser | null>(
    null
  );
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<StudioTab>('projects');
  const [statusNotice, setStatusNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [projectForm, setProjectForm] =
    useState<ProjectFormState>(EMPTY_PROJECT_FORM);
  const [skillForm, setSkillForm] = useState<SkillFormState>(EMPTY_SKILL_FORM);
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    headline: '',
    bio: '',
    location: '',
    availability: '',
    email: '',
    githubUrl: '',
    linkedinUrl: '',
    yearsExperience: 5,
    projectsShipped: 24,
    openSourceStars: '1.8k',
  });
  const [inboxMessages, setInboxMessages] = useState<ContactMessage[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      setProfileForm({
        fullName: profile.fullName,
        headline: profile.headline,
        bio: profile.bio,
        location: profile.location,
        availability: profile.availability,
        email: profile.email,
        githubUrl: profile.githubUrl,
        linkedinUrl: profile.linkedinUrl,
        yearsExperience: profile.yearsExperience,
        projectsShipped: profile.projectsShipped,
        openSourceStars: profile.openSourceStars,
      });
    }
  }, [profile]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setSessionUser(null);
        setAuthLoading(false);
        return;
      }

      try {
        const token = await user.getIdToken();
        const response = await fetch('/api/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error('Unable to verify account session.');
        }
        const data = (await response.json()) as AuthenticatedUser;
        setSessionUser(data);
      } catch (err) {
        console.error(err);
        setSessionUser(null);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const loadInbox = async () => {
    if (!firebaseUser || sessionUser?.role !== 'admin') return;
    setInboxLoading(true);
    try {
      const token = await firebaseUser.getIdToken();
      const response = await fetch('/api/messages', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error('Failed to load contact inbox.');
      }
      const rows = (await response.json()) as ContactMessage[];
      setInboxMessages(rows);
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load inbox.',
      });
    } finally {
      setInboxLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && activeTab === 'inbox' && sessionUser?.role === 'admin') {
      loadInbox();
    }
  }, [isOpen, activeTab, sessionUser?.role]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setStatusNotice(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Sign-in did not complete. Please try again.',
      });
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setSessionUser(null);
    setStatusNotice(null);
  };

  const getTokenHeader = async () => {
    if (!firebaseUser) {
      throw new Error('Please sign in first.');
    }
    const token = await firebaseUser.getIdToken();
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const handleSaveProject = async (event: FormEvent) => {
    event.preventDefault();
    setStatusNotice(null);
    setIsSaving(true);
    try {
      const headers = await getTokenHeader();
      const isEditing = projectForm.id !== null;
      const endpoint = isEditing
        ? `/api/projects/${projectForm.id}`
        : '/api/projects';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify({
          ...projectForm,
          techStack: projectForm.techStack
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Failed to save project.');
      }

      setProjectForm(EMPTY_PROJECT_FORM);
      await onDataChanged();
      setStatusNotice({
        type: 'success',
        text: isEditing
          ? 'Project updated in PostgreSQL.'
          : 'New project saved to PostgreSQL.',
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save project.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProject = async (id: number) => {
    setStatusNotice(null);
    try {
      const headers = await getTokenHeader();
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Unable to delete project.');
      }
      if (projectForm.id === id) {
        setProjectForm(EMPTY_PROJECT_FORM);
      }
      await onDataChanged();
      setStatusNotice({
        type: 'success',
        text: 'Project removed from PostgreSQL.',
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete project.',
      });
    }
  };

  const handleSaveSkill = async (event: FormEvent) => {
    event.preventDefault();
    setStatusNotice(null);
    setIsSaving(true);
    try {
      const headers = await getTokenHeader();
      const isEditing = skillForm.id !== null;
      const endpoint = isEditing
        ? `/api/skills/${skillForm.id}`
        : '/api/skills';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(skillForm),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Unable to save skill.');
      }

      setSkillForm(EMPTY_SKILL_FORM);
      await onDataChanged();
      setStatusNotice({
        type: 'success',
        text: isEditing
          ? 'Skill updated in PostgreSQL.'
          : 'New skill added to PostgreSQL.',
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save skill.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSkill = async (id: number) => {
    setStatusNotice(null);
    try {
      const headers = await getTokenHeader();
      const response = await fetch(`/api/skills/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Unable to delete skill.');
      }
      if (skillForm.id === id) {
        setSkillForm(EMPTY_SKILL_FORM);
      }
      await onDataChanged();
      setStatusNotice({
        type: 'success',
        text: 'Skill removed from PostgreSQL.',
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete skill.',
      });
    }
  };

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setStatusNotice(null);
    setIsSaving(true);
    try {
      const headers = await getTokenHeader();
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers,
        body: JSON.stringify(profileForm),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Unable to update profile.');
      }
      await onDataChanged();
      setStatusNotice({
        type: 'success',
        text: 'Portfolio profile saved to PostgreSQL.',
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleMessageRead = async (msg: ContactMessage) => {
    try {
      const headers = await getTokenHeader();
      const response = await fetch(`/api/messages/${msg.id}/read`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ isRead: !msg.isRead }),
      });
      if (!response.ok) throw new Error('Unable to update message status.');
      const updated = (await response.json()) as ContactMessage;
      setInboxMessages((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update message.',
      });
    }
  };

  const handleDeleteMessage = async (id: number) => {
    try {
      const headers = await getTokenHeader();
      const response = await fetch(`/api/messages/${id}`, {
        method: 'DELETE',
        headers,
      });
      if (!response.ok) throw new Error('Unable to delete message.');
      setInboxMessages((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete message.',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div>
            <h2
              id="studio-modal-title"
              className="text-lg font-bold tracking-tight text-zinc-900"
            >
              Portfolio Studio
            </h2>
            <p className="text-xs text-zinc-500">
              Manage projects, skills, profile details, and contact inquiries
            </p>
          </div>
          <div className="flex items-center gap-3">
            {firebaseUser && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-900 hover:text-zinc-900 whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close studio"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-900 hover:text-zinc-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {statusNotice && (
            <div
              role="status"
              className={`mb-6 flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm ${
                statusNotice.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              {statusNotice.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-700" />
              )}
              <span>{statusNotice.text}</span>
            </div>
          )}

          {authLoading ? (
            <div className="py-16 text-center text-sm text-zinc-500">
              Verifying authentication session...
            </div>
          ) : !firebaseUser ? (
            <div className="mx-auto max-w-md py-12 text-center">
              <h3 className="font-serif text-2xl font-medium text-zinc-900">
                Owner Sign-In Required
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                Sign in with your Google account to create, update, or remove
                portfolio projects, technical skills, and review incoming
                inquiries stored in PostgreSQL.
              </p>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600"
              >
                Sign in with Google
              </button>
            </div>
          ) : sessionUser?.role !== 'admin' ? (
            <div className="mx-auto max-w-md py-12 text-center">
              <h3 className="font-serif text-2xl font-medium text-zinc-900">
                Read-Only Account
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                Signed in as{' '}
                <span className="font-medium text-zinc-900">
                  {sessionUser?.email || firebaseUser.email}
                </span>
                . Only the portfolio owner account can modify published
                projects, skills, or read private inquiries.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-6 inline-flex min-h-10 items-center justify-center rounded-lg border border-zinc-300 px-5 py-2 text-sm font-medium text-zinc-800 hover:border-zinc-900"
              >
                Switch Account
              </button>
            </div>
          ) : (
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
                <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1">
                  {(
                    [
                      ['projects', 'Projects'],
                      ['skills', 'Skills'],
                      ['profile', 'Profile'],
                      ['inbox', 'Inbox'],
                    ] as const
                  ).map(([tabId, label]) => (
                    <button
                      key={tabId}
                      type="button"
                      onClick={() => {
                        setActiveTab(tabId);
                        setStatusNotice(null);
                      }}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        activeTab === tabId
                          ? 'bg-white text-zinc-900 shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-zinc-500">
                  Signed in as{' '}
                  <span className="font-medium text-zinc-900">
                    {sessionUser.email}
                  </span>
                </p>
              </div>

              {activeTab === 'projects' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-zinc-900">
                        Published Projects ({projects.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => setProjectForm(EMPTY_PROJECT_FORM)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>New Project</span>
                      </button>
                    </div>
                    <div className="mt-4 divide-y divide-zinc-200 rounded-xl border border-zinc-200">
                      {projects.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 p-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-zinc-900">
                              {item.title}
                            </p>
                            <p className="text-xs text-zinc-500">
                              {item.category} ·{' '}
                              <span className="font-mono tabular-nums">
                                {item.year}
                              </span>
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Edit ${item.title}`}
                              onClick={() =>
                                setProjectForm({
                                  id: item.id,
                                  title: item.title,
                                  category: item.category,
                                  year: item.year,
                                  clientOrRole: item.clientOrRole,
                                  summary: item.summary,
                                  architectureNotes: item.architectureNotes,
                                  impactMetric: item.impactMetric,
                                  techStack: item.techStack.join(', '),
                                  imageUrl: item.imageUrl,
                                  liveUrl: item.liveUrl,
                                  repoUrl: item.repoUrl,
                                  featured: item.featured,
                                })
                              }
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${item.title}`}
                              onClick={() => handleDeleteProject(item.id)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <form
                    onSubmit={handleSaveProject}
                    className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50/60 p-5 lg:col-span-7"
                  >
                    <h3 className="text-sm font-semibold text-zinc-900">
                      {projectForm.id ? 'Edit Project' : 'Add New Project'}
                    </h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Title
                        </label>
                        <input
                          required
                          value={projectForm.title}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              title: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                          placeholder="e.g. Distributed Task Scheduler"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Category
                        </label>
                        <input
                          required
                          value={projectForm.category}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              category: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                          placeholder="Full-Stack, Systems, Data & Maps"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Year
                        </label>
                        <input
                          required
                          value={projectForm.year}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              year: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Role or Client
                        </label>
                        <input
                          value={projectForm.clientOrRole}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              clientOrRole: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-700">
                        Summary
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={projectForm.summary}
                        onChange={(e) =>
                          setProjectForm((p) => ({
                            ...p,
                            summary: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-700">
                        Architecture Notes
                      </label>
                      <textarea
                        rows={2}
                        value={projectForm.architectureNotes}
                        onChange={(e) =>
                          setProjectForm((p) => ({
                            ...p,
                            architectureNotes: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Impact Metric
                        </label>
                        <input
                          value={projectForm.impactMetric}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              impactMetric: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                          placeholder="e.g. 99.9% uptime across 10k users"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Tech Stack (comma separated)
                        </label>
                        <input
                          value={projectForm.techStack}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              techStack: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Live URL
                        </label>
                        <input
                          value={projectForm.liveUrl}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              liveUrl: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                          placeholder="https://..."
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Repository URL
                        </label>
                        <input
                          value={projectForm.repoUrl}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              repoUrl: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                          placeholder="https://github.com/..."
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700">
                        <input
                          type="checkbox"
                          checked={projectForm.featured}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              featured: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 rounded border-zinc-300 text-blue-600"
                        />
                        <span>Feature in primary showcase</span>
                      </label>
                      <div className="flex items-center gap-2">
                        {projectForm.id && (
                          <button
                            type="button"
                            onClick={() => setProjectForm(EMPTY_PROJECT_FORM)}
                            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:border-zinc-900"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="rounded-lg bg-zinc-900 px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
                        >
                          {isSaving
                            ? 'Saving...'
                            : projectForm.id
                              ? 'Update Project'
                              : 'Create Project'}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'skills' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-zinc-900">
                        Skills Matrix ({skills.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => setSkillForm(EMPTY_SKILL_FORM)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>New Skill</span>
                      </button>
                    </div>
                    <div className="mt-4 divide-y divide-zinc-200 rounded-xl border border-zinc-200">
                      {skills.map((skill) => (
                        <div
                          key={skill.id}
                          className="flex items-center justify-between gap-3 p-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-zinc-900">
                              {skill.name}
                            </p>
                            <p className="text-xs text-zinc-500">
                              {skill.category} ·{' '}
                              <span className="font-mono tabular-nums">
                                {skill.proficiency}% · {skill.yearsUsed} yrs
                              </span>
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Edit ${skill.name}`}
                              onClick={() =>
                                setSkillForm({
                                  id: skill.id,
                                  name: skill.name,
                                  category: skill.category,
                                  proficiency: skill.proficiency,
                                  yearsUsed: skill.yearsUsed,
                                  highlight: skill.highlight,
                                })
                              }
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${skill.name}`}
                              onClick={() => handleDeleteSkill(skill.id)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <form
                    onSubmit={handleSaveSkill}
                    className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50/60 p-5 lg:col-span-6"
                  >
                    <h3 className="text-sm font-semibold text-zinc-900">
                      {skillForm.id ? 'Edit Skill' : 'Add Skill'}
                    </h3>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700">
                        Skill Name
                      </label>
                      <input
                        required
                        value={skillForm.name}
                        onChange={(e) =>
                          setSkillForm((s) => ({ ...s, name: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                        placeholder="e.g. PostgreSQL & Query Tuning"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="sm:col-span-1">
                        <label className="block text-xs font-medium text-zinc-700">
                          Category
                        </label>
                        <input
                          required
                          value={skillForm.category}
                          onChange={(e) =>
                            setSkillForm((s) => ({
                              ...s,
                              category: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Proficiency (%)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          required
                          value={skillForm.proficiency}
                          onChange={(e) =>
                            setSkillForm((s) => ({
                              ...s,
                              proficiency: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-mono tabular-nums text-zinc-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Years
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={40}
                          required
                          value={skillForm.yearsUsed}
                          onChange={(e) =>
                            setSkillForm((s) => ({
                              ...s,
                              yearsUsed: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-mono tabular-nums text-zinc-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700">
                        Practice Highlight
                      </label>
                      <input
                        value={skillForm.highlight}
                        onChange={(e) =>
                          setSkillForm((s) => ({
                            ...s,
                            highlight: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                        placeholder="Concise focus area"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      {skillForm.id && (
                        <button
                          type="button"
                          onClick={() => setSkillForm(EMPTY_SKILL_FORM)}
                          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:border-zinc-900"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded-lg bg-zinc-900 px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
                      >
                        {isSaving
                          ? 'Saving...'
                          : skillForm.id
                            ? 'Update Skill'
                            : 'Add Skill'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'profile' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="mx-auto max-w-3xl space-y-4 rounded-xl border border-zinc-200 bg-zinc-50/60 p-6"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-zinc-700">
                        Full Name
                      </label>
                      <input
                        required
                        value={profileForm.fullName}
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            fullName: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700">
                        Role Headline
                      </label>
                      <input
                        required
                        value={profileForm.headline}
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            headline: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">
                      Editorial Bio
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={profileForm.bio}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, bio: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-zinc-700">
                        Location
                      </label>
                      <input
                        value={profileForm.location}
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            location: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700">
                        Availability Notice
                      </label>
                      <input
                        value={profileForm.availability}
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            availability: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700">
                        Contact Email
                      </label>
                      <input
                        type="email"
                        required
                        value={profileForm.email}
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            email: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700">
                        GitHub URL
                      </label>
                      <input
                        value={profileForm.githubUrl}
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            githubUrl: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700">
                        LinkedIn URL
                      </label>
                      <input
                        value={profileForm.linkedinUrl}
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            linkedinUrl: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Years
                        </label>
                        <input
                          type="number"
                          value={profileForm.yearsExperience}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              yearsExperience: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-sm font-mono tabular-nums text-zinc-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          Shipped
                        </label>
                        <input
                          type="number"
                          value={profileForm.projectsShipped}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              projectsShipped: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-sm font-mono tabular-nums text-zinc-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700">
                          OSS Stars
                        </label>
                        <input
                          value={profileForm.openSourceStars}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              openSourceStars: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-sm font-mono tabular-nums text-zinc-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="rounded-lg bg-zinc-900 px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
                    >
                      {isSaving ? 'Saving...' : 'Save Profile'}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'inbox' && (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-zinc-900">
                      Contact Inquiries ({inboxMessages.length})
                    </h3>
                    <button
                      type="button"
                      onClick={loadInbox}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700"
                    >
                      Refresh Inbox
                    </button>
                  </div>
                  {inboxLoading ? (
                    <p className="py-10 text-center text-sm text-zinc-500">
                      Loading messages from PostgreSQL...
                    </p>
                  ) : inboxMessages.length === 0 ? (
                    <div className="rounded-xl border border-zinc-200 py-12 text-center">
                      <Mail className="mx-auto h-6 w-6 text-zinc-400" />
                      <p className="mt-2 text-sm text-zinc-600">
                        No contact inquiries received yet.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200">
                      {inboxMessages.map((msg) => (
                        <div key={msg.id} className="p-5">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <p className="text-sm font-semibold text-zinc-900">
                                {msg.subject}
                              </p>
                              <p className="mt-0.5 text-xs text-zinc-500">
                                {msg.senderName} · {msg.senderEmail} ·{' '}
                                <span className="font-mono tabular-nums">
                                  {new Date(msg.createdAt).toLocaleDateString()}
                                </span>
                                {' · '}
                                <span className="font-medium text-zinc-700">
                                  {msg.isRead ? 'Read' : 'Unread'}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleMessageRead(msg)}
                                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-900"
                              >
                                {msg.isRead ? 'Mark Unread' : 'Mark Read'}
                              </button>
                              <button
                                type="button"
                                aria-label="Delete message"
                                onClick={() => handleDeleteMessage(msg.id)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                            {msg.messageBody}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
