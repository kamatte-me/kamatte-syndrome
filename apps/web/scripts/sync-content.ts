import { spawnSync } from 'node:child_process';
import { access, lstat, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const contentRepository =
  'https://github.com/kamatte-me/kamatte-syndrome-content.git';
const contentDirectory = fileURLToPath(
  new URL('../kamatte-syndrome-content/', import.meta.url),
);

export const defaultContentRef = 'main';

const contentRefPattern = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;
// `git fetch` resolves only full object names, so a short SHA would fail with
// a misleading "couldn't find remote ref" error.
const abbreviatedShaPattern = /^[0-9a-f]{7,39}$/i;

/**
 * Resolves the kamatte-syndrome-content branch or full commit SHA to fetch.
 * Draft preview deployments set CONTENT_REF to a CMS branch or its head SHA.
 */
export function resolveContentRef(value: string | undefined): string {
  const ref = value?.trim() || defaultContentRef;

  if (!contentRefPattern.test(ref) || ref.includes('..')) {
    throw new Error(`CONTENT_REF is not a valid branch name or SHA: ${ref}`);
  }

  if (abbreviatedShaPattern.test(ref)) {
    throw new Error(
      `CONTENT_REF must be a full 40-character commit SHA, not an abbreviated one: ${ref}`,
    );
  }

  return ref;
}

/**
 * Builds git config environment variables that authenticate GitHub HTTPS
 * requests with the token, without writing it to the repository config.
 */
export function createGitHubAuthEnv(token: string): NodeJS.ProcessEnv {
  const credentials = Buffer.from(`x-access-token:${token}`).toString('base64');

  return {
    GIT_CONFIG_COUNT: '1',
    GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
    GIT_CONFIG_VALUE_0: `AUTHORIZATION: Basic ${credentials}`,
    GIT_TERMINAL_PROMPT: '0',
  };
}

interface SyncContentOptions {
  repository: string;
  directory: string;
  ref: string;
  env?: NodeJS.ProcessEnv;
}

async function assertDirectoryDoesNotExist(directory: string): Promise<void> {
  try {
    await lstat(directory);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      // The Vercel and CI checkouts do not contain this gitignored directory.
      return;
    }

    throw error;
  }

  throw new Error(
    `${directory} already exists. Refusing to replace the local content checkout.`,
  );
}

/**
 * Fetches a single ref of the content repository into a new directory and
 * returns the checked-out commit SHA.
 */
export async function syncContent({
  repository,
  directory,
  ref,
  env = {},
}: SyncContentOptions): Promise<string> {
  await assertDirectoryDoesNotExist(directory);

  const runGit = (args: string[]): string => {
    const result = spawnSync('git', args, {
      encoding: 'utf8',
      env: { ...process.env, ...env },
    });

    if (result.error) {
      throw result.error;
    }

    if (result.status !== 0) {
      throw new Error(result.stderr.trim() || `git ${args[0]} failed.`);
    }

    return result.stdout.trim();
  };

  try {
    // Fetch a single ref so CONTENT_REF can name either a branch or a commit SHA.
    runGit(['init', '--quiet', directory]);
    runGit(['-C', directory, 'remote', 'add', 'origin', repository]);
    runGit(['-C', directory, 'fetch', '--depth', '1', 'origin', ref]);
    runGit(['-C', directory, 'checkout', '--quiet', '--detach', 'FETCH_HEAD']);

    await Promise.all([
      access(resolve(directory, 'content')),
      access(resolve(directory, 'media')),
    ]);

    return runGit(['-C', directory, 'rev-parse', 'HEAD']);
  } catch (error) {
    // Like a failed `git clone`, leave nothing behind so a retry is not
    // refused. The directory did not exist before, so this only removes
    // what this run created.
    await rm(directory, { recursive: true, force: true });
    throw error;
  }
}

async function main(): Promise<void> {
  const token = process.env.CONTENT_REPOSITORY_TOKEN;
  const contentRef = resolveContentRef(process.env.CONTENT_REF);

  if (!token) {
    throw new Error(
      'CONTENT_REPOSITORY_TOKEN is required to fetch kamatte-syndrome-content.',
    );
  }

  const contentCommit = await syncContent({
    repository: contentRepository,
    directory: contentDirectory,
    ref: contentRef,
    env: createGitHubAuthEnv(token),
  });

  console.log(
    `Fetched kamatte-syndrome-content ${contentRef} at ${contentCommit}.`,
  );
}

// Run only via `node scripts/sync-content.ts`, not when tests import it.
if (import.meta.main) {
  await main();
}
