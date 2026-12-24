import { fetchOrgProjects, type Project, type ProjectsResult } from '#lib/projects';
import { SITE_URL, getProjectUrl } from '#lib/seo';

type SitemapPage = {
	path: string;
	changefreq: string;
	priority: string;
	lastmod: string | null;
};

const pages: SitemapPage[] = [
	{ path: '/', changefreq: 'weekly', priority: '1.0', lastmod: null },
	{ path: '/projects', changefreq: 'weekly', priority: '0.8', lastmod: null }
];

function renderUrl(page: SitemapPage, fallbackLastmod: string | null) {
	const lastmod = page.lastmod ?? fallbackLastmod;
	const lastmodTag = lastmod ? `\n\t\t<lastmod>${lastmod}</lastmod>` : '';

	return `\t<url>
\t\t<loc>${SITE_URL}${page.path}</loc>${lastmodTag}
\t\t<changefreq>${page.changefreq}</changefreq>
\t\t<priority>${page.priority}</priority>
\t</url>`;
}

export const GET = async () => {
	const result = await fetchOrgProjects().catch((): ProjectsResult | null => null);
	const latestPushedAt = result?.latestPushedAt ?? null;
	const projects: Project[] = result?.projects ?? [];

	const projectPages: SitemapPage[] = projects.map((project) => ({
		path: getProjectUrl(project.name).replace(SITE_URL, ''),
		changefreq: 'weekly',
		priority: '0.6',
		lastmod: project.pushedAt
	}));

	const urls = [
		...pages.map((page) => renderUrl(page, latestPushedAt)),
		...projectPages.map((page) => renderUrl(page, null))
	].join('\n');

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
		{
			headers: {
				'Content-Type': 'application/xml; charset=utf-8',
				'Cache-Control': 'public, max-age=3600'
			}
		}
	);
};
