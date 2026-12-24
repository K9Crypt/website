import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	GITHUB_TOKEN: {
		description: 'Optional GitHub API token used for server-side requests.',
		schema: (value) => value?.trim() || undefined
	}
});
