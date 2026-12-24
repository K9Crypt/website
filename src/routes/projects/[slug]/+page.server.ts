import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { fetchOrgProjects } from '#lib/projects';
import { fetchProjectReadme } from '#lib/readme';

export const load: PageServerLoad = async ({ params }) => {
	const { projects } = await fetchOrgProjects();
	const index = projects.findIndex((item) => item.name === params.slug);
	const project = projects[index];

	if (!project) {
		error(404, 'Project not found');
	}

	const readme = await fetchProjectReadme(project.name);
	const toLink = (item: (typeof projects)[number] | undefined) =>
		item ? { name: item.name, description: item.description } : null;

	return {
		project,
		readme,
		prev: toLink(projects[index - 1]),
		next: toLink(projects[index + 1])
	};
};
