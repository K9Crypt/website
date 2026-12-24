import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	VITE_APP_GITHUB_TOKEN: {
		description: 'Optional GitHub API token used for server-side requests (read from .env).',
		schema: (value) => value?.trim() || undefined
	}
});
