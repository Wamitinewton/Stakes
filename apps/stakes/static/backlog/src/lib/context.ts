import { ProjectKey } from '@stakes/contracts';

// A Jira project page receives its project under extension.project; there is no
// top-level projectKey in a Custom UI context.
export function projectKeyFromContext(context: unknown): ProjectKey | null {
  const extension = (context as { extension?: { project?: { key?: unknown } } } | null)?.extension;
  const parsed = ProjectKey.safeParse(extension?.project?.key);
  return parsed.success ? parsed.data : null;
}
