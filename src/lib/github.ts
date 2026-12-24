import { GITHUB_TOKEN } from '$app/env/private';

export function githubHeaders(accept = 'application/vnd.github+json') {
	const headers: Record<string, string> = {
		Accept: accept,
		'User-Agent': 'k9crypt-website'
	};

	const token =
		GITHUB_TOKEN ?? (typeof process !== 'undefined' ? process.env.GITHUB_TOKEN : undefined);
	if (token?.trim()) headers.Authorization = `Bearer ${token.trim()}`;

	return headers;
}
