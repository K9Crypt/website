import type { RequestHandler } from './$types';
import { fetchOrgProjects } from '#lib/projects';
import { buildLlmsFull } from '#lib/markdown';

export const GET: RequestHandler = async () => {
	const { projects } = await fetchOrgProjects();

	return new Response(buildLlmsFull(projects), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=300'
		}
	});
};
