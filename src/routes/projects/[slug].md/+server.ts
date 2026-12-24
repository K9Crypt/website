import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fetchOrgProjects } from '#lib/projects';
import { fetchProjectReadmeMarkdown } from '#lib/readme';
import { buildProjectMarkdown } from '#lib/markdown';

export const GET: RequestHandler = async ({ params }) => {
	const { projects } = await fetchOrgProjects();
	const project = projects.find((item) => item.name === params.slug);

	if (!project) {
		error(404, 'Project not found');
	}

	const { markdown } = await fetchProjectReadmeMarkdown(project.name);

	return new Response(buildProjectMarkdown(project, markdown), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Cache-Control': 'public, max-age=300'
		}
	});
};
