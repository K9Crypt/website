import type { PageServerLoad } from './$types';
import { fetchOrgProjects } from '#lib/projects';

export const load: PageServerLoad = async () => {
	const { projects, error } = await fetchOrgProjects();

	return { projects, error };
};
