import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  role: text('role').notNull().default('visitor'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const profile = pgTable('profile', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  headline: text('headline').notNull(),
  bio: text('bio').notNull(),
  location: text('location').notNull(),
  availability: text('availability').notNull(),
  email: text('email').notNull(),
  githubUrl: text('github_url').notNull(),
  linkedinUrl: text('linkedin_url').notNull(),
  heroImageUrl: text('hero_image_url').notNull(),
  yearsExperience: integer('years_experience').notNull().default(5),
  projectsShipped: integer('projects_shipped').notNull().default(24),
  openSourceStars: text('open_source_stars').notNull().default('1.8k'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  year: text('year').notNull(),
  clientOrRole: text('client_or_role').notNull(),
  summary: text('summary').notNull(),
  architectureNotes: text('architecture_notes').notNull(),
  impactMetric: text('impact_metric').notNull(),
  techStack: jsonb('tech_stack').$type<string[]>().notNull(),
  imageUrl: text('image_url').notNull(),
  liveUrl: text('live_url').notNull().default(''),
  repoUrl: text('repo_url').notNull().default(''),
  featured: boolean('featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  ownerId: integer('owner_id').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
});

export const skills = pgTable('skills', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  proficiency: integer('proficiency').notNull(),
  yearsUsed: integer('years_used').notNull().default(2),
  highlight: text('highlight').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const experiences = pgTable('experiences', {
  id: serial('id').primaryKey(),
  role: text('role').notNull(),
  organization: text('organization').notNull(),
  period: text('period').notNull(),
  location: text('location').notNull(),
  summary: text('summary').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  senderName: text('sender_name').notNull(),
  senderEmail: text('sender_email').notNull(),
  subject: text('subject').notNull(),
  messageBody: text('message_body').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  owner: one(users, {
    fields: [projects.ownerId],
    references: [users.id],
  }),
}));

export type UserRecord = typeof users.$inferSelect;
export type ProfileRecord = typeof profile.$inferSelect;
export type ProjectRecord = typeof projects.$inferSelect;
export type SkillRecord = typeof skills.$inferSelect;
export type ExperienceRecord = typeof experiences.$inferSelect;
export type MessageRecord = typeof messages.$inferSelect;
