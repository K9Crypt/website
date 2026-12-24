const CACHE_RULES: Array<[RegExp, string]> = [
	[/^\/fonts\//, 'public, max-age=2592000, stale-while-revalidate=86400'],
	[/^\/assets\//, 'public, max-age=604800, stale-while-revalidate=86400'],
	[/^\/og-image\.png$/, 'public, max-age=604800, stale-while-revalidate=86400'],
	[/^\/(robots\.txt|site\.webmanifest)$/, 'public, max-age=3600, stale-while-revalidate=86400'],
	[/^\/\.well-known\/security\.txt$/, 'public, max-age=86400, stale-while-revalidate=604800'],
	[/^\/og\//, 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400'],
	[
		/^\/(llms\.txt|llms-full\.txt|projects\.json)$/,
		'public, max-age=300, stale-while-revalidate=3600'
	],
	[/^\/(index|projects)\.md$/, 'public, max-age=300, stale-while-revalidate=3600'],
	[/^\/projects\/[^/]+\.md$/, 'public, max-age=300, stale-while-revalidate=3600']
];

export function cacheControlForPath(pathname: string): string | null {
	for (const [pattern, header] of CACHE_RULES) {
		if (pattern.test(pathname)) return header;
	}

	return null;
}
