import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  createGitHubAuthEnv,
  defaultContentRef,
  resolveContentRef,
  syncContent,
} from './sync-content.ts';

// Keep the developer's global git config (signing, URL rewrites) out of the tests.
const isolatedGitEnv: NodeJS.ProcessEnv = {
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};

function git(cwd: string, args: string[]): string {
  const result = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, ...isolatedGitEnv },
  });

  if (result.status !== 0) {
    throw new Error(result.stderr);
  }

  return result.stdout.trim();
}

async function commitFile(
  repository: string,
  path: string,
  content: string,
): Promise<string> {
  await mkdir(join(repository, path, '..'), { recursive: true });
  await writeFile(join(repository, path), content);
  git(repository, ['add', '--all']);
  git(repository, ['commit', '--quiet', '--message', `Update ${path}`]);
  return git(repository, ['rev-parse', 'HEAD']);
}

describe('resolveContentRef', () => {
  it('defaults to main when unset or blank', () => {
    expect(resolveContentRef(undefined)).toBe(defaultContentRef);
    expect(resolveContentRef('')).toBe(defaultContentRef);
    expect(resolveContentRef('  ')).toBe(defaultContentRef);
  });

  it('accepts CMS branches and commit SHAs', () => {
    expect(resolveContentRef('cms/posts/hello-world')).toBe(
      'cms/posts/hello-world',
    );
    expect(resolveContentRef('0123456789abcdef0123456789abcdef01234567')).toBe(
      '0123456789abcdef0123456789abcdef01234567',
    );
  });

  it('rejects option-like or malformed refs', () => {
    expect(() => resolveContentRef('--upload-pack=x')).toThrow();
    expect(() => resolveContentRef('cms/../main')).toThrow();
    expect(() => resolveContentRef('cms/posts/a b')).toThrow();
  });

  it('rejects abbreviated SHAs that git fetch cannot resolve', () => {
    expect(() => resolveContentRef('4cbc9eb')).toThrow('full 40-character');
    expect(() =>
      resolveContentRef('0123456789abcdef0123456789abcdef0123456'),
    ).toThrow('full 40-character');
  });
});

describe('createGitHubAuthEnv', () => {
  it('scopes the token to GitHub HTTPS requests as basic auth', () => {
    const env = createGitHubAuthEnv('secret-token');

    expect(env.GIT_CONFIG_COUNT).toBe('1');
    expect(env.GIT_CONFIG_KEY_0).toBe('http.https://github.com/.extraheader');
    expect(env.GIT_TERMINAL_PROMPT).toBe('0');

    const credentials = env.GIT_CONFIG_VALUE_0?.replace(
      'AUTHORIZATION: Basic ',
      '',
    );
    expect(Buffer.from(credentials ?? '', 'base64').toString()).toBe(
      'x-access-token:secret-token',
    );
  });
});

describe('syncContent', () => {
  let workspace: string;
  let source: string;
  let repository: string;
  let directory: string;

  beforeEach(async () => {
    workspace = await mkdtemp(join(tmpdir(), 'sync-content-'));
    source = join(workspace, 'source');
    repository = pathToFileURL(source).href;
    directory = join(workspace, 'kamatte-syndrome-content');

    await mkdir(source);
    git(source, ['init', '--quiet', '--initial-branch', 'main']);
  });

  afterEach(async () => {
    await rm(workspace, { recursive: true, force: true });
  });

  async function createContentRepository() {
    await commitFile(source, 'media/.gitkeep', '');
    const first = await commitFile(source, 'content/post.md', 'first');
    const second = await commitFile(source, 'content/post.md', 'second');

    git(source, ['switch', '--quiet', '--create', 'cms/posts/draft']);
    const draft = await commitFile(source, 'content/post.md', 'draft');
    git(source, ['switch', '--quiet', 'main']);

    return { first, second, draft };
  }

  const readPost = () => readFile(join(directory, 'content/post.md'), 'utf8');

  it('checks out the head of the default branch', async () => {
    const { second } = await createContentRepository();

    await expect(
      syncContent({ repository, directory, ref: 'main', env: isolatedGitEnv }),
    ).resolves.toBe(second);
    await expect(readPost()).resolves.toBe('second');
  });

  it('checks out a CMS draft branch', async () => {
    const { draft } = await createContentRepository();

    await expect(
      syncContent({
        repository,
        directory,
        ref: 'cms/posts/draft',
        env: isolatedGitEnv,
      }),
    ).resolves.toBe(draft);
    await expect(readPost()).resolves.toBe('draft');
  });

  it('checks out a commit SHA', async () => {
    const { first } = await createContentRepository();

    await expect(
      syncContent({ repository, directory, ref: first, env: isolatedGitEnv }),
    ).resolves.toBe(first);
    await expect(readPost()).resolves.toBe('first');
  });

  it('refuses to replace an existing directory', async () => {
    await createContentRepository();
    await mkdir(directory);
    await writeFile(join(directory, 'local.md'), 'keep');

    await expect(
      syncContent({ repository, directory, ref: 'main', env: isolatedGitEnv }),
    ).rejects.toThrow('already exists');
    await expect(readFile(join(directory, 'local.md'), 'utf8')).resolves.toBe(
      'keep',
    );
    expect(existsSync(join(directory, '.git'))).toBe(false);
  });

  it('fails and cleans up when the media directory is missing', async () => {
    await commitFile(source, 'content/post.md', 'first');

    await expect(
      syncContent({ repository, directory, ref: 'main', env: isolatedGitEnv }),
    ).rejects.toThrow();
    expect(existsSync(directory)).toBe(false);
  });

  it('cleans up after a failed fetch so a retry can succeed', async () => {
    const { second } = await createContentRepository();

    await expect(
      syncContent({
        repository,
        directory,
        ref: 'cms/posts/missing',
        env: isolatedGitEnv,
      }),
    ).rejects.toThrow();
    expect(existsSync(directory)).toBe(false);

    await expect(
      syncContent({ repository, directory, ref: 'main', env: isolatedGitEnv }),
    ).resolves.toBe(second);
  });
});
