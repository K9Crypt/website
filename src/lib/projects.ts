import { githubHeaders } from '#lib/github';

export type Project = {
	name: string;
	description: string;
	url: string;
	language: string | null;
	license: string | null;
	stars: number;
	forks: number;
	updatedAt: string;
	updatedLabel: string;
	pushedAt: string | null;
	archived: boolean;
};

export type ProjectsResult = {
	projects: Project[];
	latestPushedAt: string | null;
	error: string | null;
};

type GitHubRepo = {
	name: string;
	description: string | null;
	html_url: string;
	language: string | null;
	stargazers_count: number;
	forks_count: number;
	archived?: boolean;
	fork?: boolean;
	license: { spdx_id?: string | null; name?: string | null } | null;
	updated_at: string;
	pushed_at?: string | null;
};

const API_URL = 'https://api.github.com/orgs/K9Crypt/repos?type=public&per_page=100&sort=updated';
const CACHE_MS = 5 * 60 * 1000;
const dateFormatter = new Intl.DateTimeFormat('en', {
	month: 'short',
	day: 'numeric',
	year: 'numeric',
	timeZone: 'UTC'
});

let cache: { expires: number; result: ProjectsResult } | null = null;

export async function fetchOrgProjects(): Promise<ProjectsResult> {
	if (cache && cache.expires > Date.now()) return cache.result;

	try {
		const response = await fetch(API_URL, {
			headers: githubHeaders()
		});

		if (!response.ok) {
			throw new Error(`GitHub API responded with ${response.status}`);
		}

		const repos = (await response.json()) as GitHubRepo[];

		const projects: Project[] = repos
			.filter((repo) => repo.name !== '.github' && !repo.fork)
			.map((repo) => ({
				name: repo.name,
				description: repo.description ?? 'No description provided.',
				url: repo.html_url,
				language: repo.language,
				license:
					repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION'
						? repo.license.spdx_id
						: null,
				stars: repo.stargazers_count,
				forks: repo.forks_count,
				updatedAt: repo.updated_at,
				updatedLabel: `Updated ${dateFormatter.format(new Date(repo.updated_at))}`,
				pushedAt: repo.pushed_at ?? null,
				archived: Boolean(repo.archived)
			}));

		const pushedTimestamps = repos
			.map((repo) => (repo.pushed_at ? Date.parse(repo.pushed_at) : NaN))
			.filter((timestamp) => Number.isFinite(timestamp));
		const latestPushedAt = pushedTimestamps.length
			? new Date(Math.max(...pushedTimestamps)).toISOString()
			: null;

		const result: ProjectsResult = { projects, latestPushedAt, error: null };
		cache = { expires: Date.now() + CACHE_MS, result };
		return result;
	} catch (error) {
		console.warn('Unable to fetch K9Crypt repositories from GitHub', error);
		if (cache) return cache.result;
		return {
			projects: [],
			latestPushedAt: null,
			error: 'Public repositories could not be loaded from GitHub right now.'
		};
	}
}
