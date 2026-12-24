import { SITE_URL } from '#lib/seo';

export const GET = () => {
	const urls = `\t<url>
\t\t<loc>${SITE_URL}/</loc>
\t\t<changefreq>weekly</changefreq>
\t\t<priority>1.0</priority>
\t</url>`;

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
