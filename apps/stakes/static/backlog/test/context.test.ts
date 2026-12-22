import { describe, expect, it } from 'vitest';
import { projectKeyFromContext } from '../src/lib/context';

describe('projectKeyFromContext', () => {
  it('reads the key from a project page context', () => {
    const context = {
      extension: {
        type: 'jira:projectPage',
        project: { id: '10000', key: 'PAY', type: 'software' },
      },
    };
    expect(projectKeyFromContext(context)).toBe('PAY');
  });

  it('returns null when the context has no project', () => {
    expect(projectKeyFromContext({ extension: { type: 'jira:projectPage' } })).toBeNull();
    expect(projectKeyFromContext({})).toBeNull();
    expect(projectKeyFromContext(null)).toBeNull();
  });

  it('ignores the old top-level shape', () => {
    expect(projectKeyFromContext({ extensionContext: { projectKey: 'PAY' } })).toBeNull();
  });

  it('rejects a value that is not a project key', () => {
    expect(projectKeyFromContext({ extension: { project: { key: 'not a key' } } })).toBeNull();
  });
});
