import type { RequestHandler } from './$types';
import { buildHomeMarkdown } from '#lib/markdown';

export const GET: RequestHandler = () =>
	new Response(buildHomeMarkdown(), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Cache-Control': 'public, max-age=300'
		}
	});
