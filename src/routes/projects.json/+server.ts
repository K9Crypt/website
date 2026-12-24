import type { RequestHandler } from './$types';
import { fetchOrgProjects } from '#lib/projects';
import { getProjectUrl } from '#lib/seo';

export const GET: RequestHandler = async () => {
	const { projects } = await fetchOrgProjects();

	const catalog = {
		projects: [...projects]
			.sort((a, b) => a.name.localeCompare(b.name))
			.map((project) => ({
				name: project.name,
				slug: project.name,
				description: project.description,
				url: getProjectUrl(project.name),
				repo: `https://github.com/k9crypt/${encodeURIComponent(project.name)}`,
				language: project.language,
				license: project.license,
				pushedAt: project.pushedAt,
				stars: project.stars
			}))
	};

	return new Response(JSON.stringify(catalog, null, 2), {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'public, max-age=300'
		}
	});
};
