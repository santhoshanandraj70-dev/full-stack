import { asc, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  experiences,
  messages,
  profile,
  projects,
  skills,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

async function runInitialSeed() {
  const existingProfile = await db.select().from(profile).limit(1);
  if (existingProfile.length > 0) {
    return;
  }

  await db.insert(profile).values({
    fullName: 'Santhosh Anandraj',
    headline: 'Full-Stack Systems & Product Engineer',
    bio: 'I design and build resilient web platforms, developer tooling, and data-intensive interfaces—bridging distributed PostgreSQL backends with editorial, high-clarity frontend architecture.',
    location: 'Bengaluru, India',
    availability: 'Available for Q1 2027 engineering leadership & product builds',
    email: 'santhoshanandraj70@gmail.com',
    githubUrl: 'https://github.com/santhoshanandraj',
    linkedinUrl: 'https://linkedin.com/in/santhoshanandraj',
    heroImageUrl:
      '/src/assets/images/hero_workspace_editorial_1796182964905.jpg',
    yearsExperience: 5,
    projectsShipped: 24,
    openSourceStars: '1.8k',
  });

  await db.insert(projects).values([
    {
      slug: 'meridian-treasury-ledger',
      title: 'Meridian Treasury Ledger',
      category: 'Full-Stack',
      year: '2026',
      clientOrRole: 'Lead Full-Stack Architect',
      summary:
        'Real-time double-entry reconciliation platform and liquidity analytics cockpit processing multi-currency institutional settlement streams.',
      architectureNotes:
        'Built with a Node.js and Express ingestion pipeline backed by PostgreSQL advisory locks, Drizzle ORM typed projections, and an optimistic React canvas capable of rendering 50,000+ ledger rows at 60fps.',
      impactMetric: '42ms p95 ledger query latency across 4.2M rows',
      techStack: ['React', 'TypeScript', 'Express', 'PostgreSQL', 'Drizzle ORM'],
      imageUrl:
        '/src/assets/images/project_fintech_ledger_1796182965518.jpg',
      liveUrl: 'https://meridian-ledger.example.com',
      repoUrl: 'https://github.com/santhoshanandraj/meridian-ledger',
      featured: true,
      sortOrder: 1,
    },
    {
      slug: 'avalon-spatial-atlas',
      title: 'Avalon Terrain & Sensor Atlas',
      category: 'Data & Maps',
      year: '2026',
      clientOrRole: 'Principal Systems Engineer',
      summary:
        'Environmental telemetry console unifying alpine weather stations, snowpack depth sensors, and contour elevation profiles in a unified field-ready tablet interface.',
      architectureNotes:
        'Streams telemetry packets over HTTP/2 into partitioned PostgreSQL time-series tables, serving pre-aggregated GeoJSON tiles and elevation slices via an Express caching proxy.',
      impactMetric: '99.94% field sensor ingestion uptime over 14 months',
      techStack: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
      imageUrl:
        '/src/assets/images/project_spatial_atlas_1796182965853.jpg',
      liveUrl: 'https://avalon-atlas.example.com',
      repoUrl: 'https://github.com/santhoshanandraj/avalon-atlas',
      featured: true,
      sortOrder: 2,
    },
    {
      slug: 'amberwave-dsp-engine',
      title: 'Amberwave DSP & Patch Studio',
      category: 'Systems',
      year: '2025',
      clientOrRole: 'Creator & Core Maintainer',
      summary:
        'Browser-native WebAssembly audio synthesis workbench and hardware patch librarian modeled after precision analog-digital desktop instruments.',
      architectureNotes:
        'Combines an AudioWorklet DSP kernel written in Rust/Wasm with a shared patch registry stored in PostgreSQL and zero-allocation oscilloscope rendering.',
      impactMetric: '1.8k+ GitHub stars and 320+ community synth patches',
      techStack: ['WebAudio', 'TypeScript', 'React', 'Express', 'PostgreSQL'],
      imageUrl:
        '/src/assets/images/project_sound_engine_1796182966722.jpg',
      liveUrl: 'https://amberwave.example.com',
      repoUrl: 'https://github.com/santhoshanandraj/amberwave-dsp',
      featured: true,
      sortOrder: 3,
    },
    {
      slug: 'folio-monograph-press',
      title: 'Folio Monograph Publishing System',
      category: 'Design Engineering',
      year: '2025',
      clientOrRole: 'Design Technologist',
      summary:
        'Structured editorial publishing platform translating Swiss grid monographs into responsive digital editions with live layout inspection and revision history.',
      architectureNotes:
        'Separates typographic token definitions from manuscript content in PostgreSQL JSONB blocks, exposing deterministic preview routes and static export pipelines.',
      impactMetric: '3.4x faster editorial production turnaround',
      techStack: ['React', 'Tailwind CSS', 'Node.js', 'PostgreSQL', 'Vite'],
      imageUrl:
        '/src/assets/images/project_editorial_press_1796182967005.jpg',
      liveUrl: 'https://folio-press.example.com',
      repoUrl: 'https://github.com/santhoshanandraj/folio-press',
      featured: false,
      sortOrder: 4,
    },
  ]);

  await db.insert(skills).values([
    {
      name: 'TypeScript & JavaScript (ES2024)',
      category: 'Frontend',
      proficiency: 96,
      yearsUsed: 5,
      highlight: 'Strict end-to-end type safety across client & server',
      sortOrder: 1,
    },
    {
      name: 'React 19 & Next-Gen SPA Architecture',
      category: 'Frontend',
      proficiency: 95,
      yearsUsed: 5,
      highlight: 'Composable UI systems, accessible state & zero-jank motion',
      sortOrder: 2,
    },
    {
      name: 'HTML5, CSS3 & Tailwind CSS v4',
      category: 'Frontend',
      proficiency: 94,
      yearsUsed: 6,
      highlight: 'Editorial typography, responsive grids & WCAG AA contrast',
      sortOrder: 3,
    },
    {
      name: 'Node.js & Express.js',
      category: 'Backend',
      proficiency: 94,
      yearsUsed: 5,
      highlight: 'RESTful API design, middleware pipelines & token auth',
      sortOrder: 4,
    },
    {
      name: 'Python (FastAPI & Flask)',
      category: 'Backend',
      proficiency: 86,
      yearsUsed: 4,
      highlight: 'Data processing services & async API microservices',
      sortOrder: 5,
    },
    {
      name: 'PostgreSQL & Cloud SQL',
      category: 'Database & Cloud',
      proficiency: 92,
      yearsUsed: 5,
      highlight: 'Relational modeling, indexing, pooling & query tuning',
      sortOrder: 6,
    },
    {
      name: 'Drizzle ORM & Schema Migrations',
      category: 'Database & Cloud',
      proficiency: 91,
      yearsUsed: 3,
      highlight: 'Type-safe SQL projections and zero-downtime migrations',
      sortOrder: 7,
    },
    {
      name: 'Firebase Auth & Cloud Run Deployment',
      category: 'Database & Cloud',
      proficiency: 88,
      yearsUsed: 3,
      highlight: 'Production containerization, IAM & OAuth verification',
      sortOrder: 8,
    },
    {
      name: 'System Design & API Security',
      category: 'Architecture & Tooling',
      proficiency: 90,
      yearsUsed: 4,
      highlight: 'Input validation, least-privilege RBAC & rate resilience',
      sortOrder: 9,
    },
    {
      name: 'Vite, Docker & CI/CD Workflows',
      category: 'Architecture & Tooling',
      proficiency: 89,
      yearsUsed: 4,
      highlight: 'Automated linting, bundle optimization & reproducible builds',
      sortOrder: 10,
    },
  ]);

  await db.insert(experiences).values([
    {
      role: 'Senior Full-Stack Engineer',
      organization: 'Northstar Financial Systems',
      period: '2024 — Present',
      location: 'Bengaluru',
      summary:
        'Architected core ledger APIs in Node.js and PostgreSQL, cutting reconciliation latency by 64% while leading frontend architecture for institutional analytics.',
      sortOrder: 1,
    },
    {
      role: 'Product Software Engineer',
      organization: 'Kestrel Spatial Labs',
      period: '2022 — 2024',
      location: 'Remote',
      summary:
        'Built real-time sensor ingestion pipelines and responsive mapping consoles serving field engineering teams across 12 regional deployments.',
      sortOrder: 2,
    },
    {
      role: 'Full-Stack Developer',
      organization: 'Studio Monograph',
      period: '2021 — 2022',
      location: 'Chennai',
      summary:
        'Delivered bespoke editorial publishing platforms, headless CMS backends, and accessible design systems for independent media studios.',
      sortOrder: 3,
    },
  ]);
}

export async function ensurePortfolioSeeded() {
  if (!seedPromise) {
    seedPromise = runInitialSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}

export async function getPublicPortfolio() {
  try {
    await ensurePortfolioSeeded();

    const [profileRows, projectRows, skillRows, experienceRows] =
      await Promise.all([
        db.select().from(profile).orderBy(asc(profile.id)).limit(1),
        db
          .select()
          .from(projects)
          .orderBy(asc(projects.sortOrder), desc(projects.createdAt)),
        db.select().from(skills).orderBy(asc(skills.sortOrder), asc(skills.id)),
        db
          .select()
          .from(experiences)
          .orderBy(asc(experiences.sortOrder), asc(experiences.id)),
      ]);

    return {
      profile: profileRows[0] || null,
      projects: projectRows,
      skills: skillRows,
      experiences: experienceRows,
    };
  } catch (error) {
    console.error('Failed to fetch portfolio data:', error);
    throw new Error('Unable to load portfolio data from database.', {
      cause: error,
    });
  }
}

export async function getProjectsByCategory(category?: string) {
  try {
    await ensurePortfolioSeeded();
    if (category && category !== 'All') {
      return await db
        .select()
        .from(projects)
        .where(eq(projects.category, category))
        .orderBy(asc(projects.sortOrder), desc(projects.createdAt));
    }
    return await db
      .select()
      .from(projects)
      .orderBy(asc(projects.sortOrder), desc(projects.createdAt));
  } catch (error) {
    console.error('Failed to fetch projects:', error);
    throw new Error('Unable to load projects.', { cause: error });
  }
}

export interface UpsertProjectInput {
  title: string;
  category: string;
  year: string;
  clientOrRole: string;
  summary: string;
  architectureNotes: string;
  impactMetric: string;
  techStack: string[];
  imageUrl: string;
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
  ownerId?: number;
}

function makeSlug(title: string) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'project'}-${suffix}`;
}

export async function createProject(input: UpsertProjectInput) {
  try {
    const existing = await db.select({ id: projects.id }).from(projects);
    const result = await db
      .insert(projects)
      .values({
        slug: makeSlug(input.title),
        title: input.title,
        category: input.category,
        year: input.year,
        clientOrRole: input.clientOrRole,
        summary: input.summary,
        architectureNotes: input.architectureNotes,
        impactMetric: input.impactMetric,
        techStack: input.techStack,
        imageUrl: input.imageUrl,
        liveUrl: input.liveUrl,
        repoUrl: input.repoUrl,
        featured: input.featured,
        sortOrder: existing.length + 1,
        ownerId: input.ownerId,
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Failed to create project:', error);
    throw new Error('Unable to create project.', { cause: error });
  }
}

export async function updateProject(id: number, input: UpsertProjectInput) {
  try {
    const result = await db
      .update(projects)
      .set({
        title: input.title,
        category: input.category,
        year: input.year,
        clientOrRole: input.clientOrRole,
        summary: input.summary,
        architectureNotes: input.architectureNotes,
        impactMetric: input.impactMetric,
        techStack: input.techStack,
        imageUrl: input.imageUrl,
        liveUrl: input.liveUrl,
        repoUrl: input.repoUrl,
        featured: input.featured,
      })
      .where(eq(projects.id, id))
      .returning();

    return result[0] || null;
  } catch (error) {
    console.error('Failed to update project:', error);
    throw new Error('Unable to update project.', { cause: error });
  }
}

export async function deleteProject(id: number) {
  try {
    const result = await db
      .delete(projects)
      .where(eq(projects.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Failed to delete project:', error);
    throw new Error('Unable to delete project.', { cause: error });
  }
}

export interface UpsertSkillInput {
  name: string;
  category: string;
  proficiency: number;
  yearsUsed: number;
  highlight: string;
}

export async function createSkill(input: UpsertSkillInput) {
  try {
    const existing = await db.select({ id: skills.id }).from(skills);
    const result = await db
      .insert(skills)
      .values({
        name: input.name,
        category: input.category,
        proficiency: input.proficiency,
        yearsUsed: input.yearsUsed,
        highlight: input.highlight,
        sortOrder: existing.length + 1,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to create skill:', error);
    throw new Error('Unable to create skill.', { cause: error });
  }
}

export async function updateSkill(id: number, input: UpsertSkillInput) {
  try {
    const result = await db
      .update(skills)
      .set({
        name: input.name,
        category: input.category,
        proficiency: input.proficiency,
        yearsUsed: input.yearsUsed,
        highlight: input.highlight,
      })
      .where(eq(skills.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Failed to update skill:', error);
    throw new Error('Unable to update skill.', { cause: error });
  }
}

export async function deleteSkill(id: number) {
  try {
    const result = await db
      .delete(skills)
      .where(eq(skills.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Failed to delete skill:', error);
    throw new Error('Unable to delete skill.', { cause: error });
  }
}

export interface UpdateProfileInput {
  fullName: string;
  headline: string;
  bio: string;
  location: string;
  availability: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  yearsExperience: number;
  projectsShipped: number;
  openSourceStars: string;
}

export async function updateProfile(input: UpdateProfileInput) {
  try {
    const existing = await db.select().from(profile).orderBy(asc(profile.id)).limit(1);
    if (existing.length === 0) {
      const inserted = await db
        .insert(profile)
        .values({
          ...input,
          heroImageUrl:
            '/src/assets/images/hero_workspace_editorial_1796182964905.jpg',
        })
        .returning();
      return inserted[0];
    }

    const updated = await db
      .update(profile)
      .set({
        fullName: input.fullName,
        headline: input.headline,
        bio: input.bio,
        location: input.location,
        availability: input.availability,
        email: input.email,
        githubUrl: input.githubUrl,
        linkedinUrl: input.linkedinUrl,
        yearsExperience: input.yearsExperience,
        projectsShipped: input.projectsShipped,
        openSourceStars: input.openSourceStars,
        updatedAt: new Date(),
      })
      .where(eq(profile.id, existing[0].id))
      .returning();

    return updated[0];
  } catch (error) {
    console.error('Failed to update profile:', error);
    throw new Error('Unable to update profile.', { cause: error });
  }
}

export interface CreateMessageInput {
  senderName: string;
  senderEmail: string;
  subject: string;
  messageBody: string;
}

export async function createContactMessage(input: CreateMessageInput) {
  try {
    const result = await db
      .insert(messages)
      .values({
        senderName: input.senderName,
        senderEmail: input.senderEmail,
        subject: input.subject,
        messageBody: input.messageBody,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to save contact message:', error);
    throw new Error('Unable to send message right now.', { cause: error });
  }
}

export async function listContactMessages() {
  try {
    return await db
      .select()
      .from(messages)
      .orderBy(desc(messages.createdAt), desc(messages.id));
  } catch (error) {
    console.error('Failed to load contact messages:', error);
    throw new Error('Unable to load inbox messages.', { cause: error });
  }
}

export async function setMessageReadStatus(id: number, isRead: boolean) {
  try {
    const result = await db
      .update(messages)
      .set({ isRead })
      .where(eq(messages.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Failed to update message status:', error);
    throw new Error('Unable to update message.', { cause: error });
  }
}

export async function deleteContactMessage(id: number) {
  try {
    const result = await db
      .delete(messages)
      .where(eq(messages.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Failed to delete contact message:', error);
    throw new Error('Unable to delete message.', { cause: error });
  }
}
