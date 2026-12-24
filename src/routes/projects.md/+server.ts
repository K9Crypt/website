import type { RequestHandler } from './$types';
import { fetchOrgProjects } from '#lib/projects';
import { buildProjectsMarkdown } from '#lib/markdown';

export const GET: RequestHandler = async () => {
	const { projects } = await fetchOrgProjects();

	return new Response(buildProjectsMarkdown(projects), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Cache-Control': 'public, max-age=300'
		}
	});
};
