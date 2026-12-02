import { db } from './index.ts';
import { users } from './schema.ts';

const INITIAL_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || 'santhoshanandraj70@gmail.com'
)
  .trim()
  .toLowerCase();

export async function getOrCreateUser(uid: string, email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const resolvedRole =
    normalizedEmail === INITIAL_ADMIN_EMAIL ? 'admin' : 'visitor';

  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        role: resolvedRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          role: resolvedRole,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Failed to upsert user record:', error);
    throw new Error('Unable to synchronize user profile.', { cause: error });
  }
}
