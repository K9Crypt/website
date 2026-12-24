import { githubHeaders } from '#lib/github';
import { fetchOrgProjects } from '#lib/projects';
import { SITE_URL } from '#lib/seo';

const FEED_URL = `${SITE_URL}/feed.xml`;
const RELEASES_PER_REPO = 10;

type GitHubRelease = {
	id: number;
	tag_name: string;
	name: string | null;
	html_url: string;
	body: string | null;
	published_at: string | null;
	created_at: string;
	draft?: boolean;
};

type FeedEntry = {
	title: string;
	link: string;
	id: string;
	updated: string;
	summary: string;
};

function escapeXml(value: string) {
	let clean = '';

	for (const character of value) {
		const code = character.charCodeAt(0);
		if (code === 9 || code === 10 || code === 13 || code >= 32) clean += character;
	}

	return clean
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

async function fetchRepoReleases(repoName: string): Promise<FeedEntry[]> {
	try {
		const response = await fetch(
			`https://api.github.com/repos/K9Crypt/${encodeURIComponent(repoName)}/releases?per_page=${RELEASES_PER_REPO}`,
			{
				headers: githubHeaders()
			}
		);

		if (!response.ok) {
			console.warn(`GitHub releases request for ${repoName} responded with ${response.status}`);
			return [];
		}

		const data: unknown = await response.json();
		if (!Array.isArray(data)) return [];

		return (data as GitHubRelease[])
			.filter((release) => !release.draft && release.html_url)
			.map((release) => {
				const updated = release.published_at ?? release.created_at;
				const summary = release.body?.trim() || `Release ${release.tag_name} from ${repoName}.`;

				return {
					title: release.name?.trim() || `${repoName} ${release.tag_name}`,
					link: release.html_url,
					id: release.html_url,
					updated,
					summary
				};
			});
	} catch (error) {
		console.warn(`Unable to fetch GitHub releases for ${repoName}`, error);
		return [];
	}
}

export const GET = async () => {
	const { projects } = await fetchOrgProjects();

	const results = await Promise.allSettled(
		projects.map((project) => fetchRepoReleases(project.name))
	);

	const entries = results
		.flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
		.filter((entry) => Number.isFinite(Date.parse(entry.updated)))
		.sort((a, b) => Date.parse(b.updated) - Date.parse(a.updated));

	const updated = entries[0]?.updated ?? new Date().toISOString();

	const items = entries
		.map(
			(entry) => `\t<entry>
\t\t<title>${escapeXml(entry.title)}</title>
\t\t<link href="${escapeXml(entry.link)}" rel="alternate" type="text/html"/>
\t\t<id>${escapeXml(entry.id)}</id>
\t\t<updated>${escapeXml(entry.updated)}</updated>
\t\t<summary>${escapeXml(entry.summary)}</summary>
\t</entry>`
		)
		.join('\n');

	const feed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
\t<title>K9Crypt releases</title>
\t<subtitle>New releases from K9Crypt public repositories</subtitle>
\t<link href="${escapeXml(FEED_URL)}" rel="self" type="application/atom+xml"/>
\t<link href="${escapeXml(SITE_URL)}" rel="alternate" type="text/html"/>
\t<id>${escapeXml(FEED_URL)}</id>
\t<updated>${escapeXml(updated)}</updated>
\t<author>
\t\t<name>K9Crypt</name>
\t\t<uri>${escapeXml(SITE_URL)}</uri>
\t</author>
${items}
</feed>
`;

	return new Response(feed, {
		headers: {
			'Content-Type': 'application/atom+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
