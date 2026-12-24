import type { RequestHandler } from './$types';
import { buildLlmsFull } from '#lib/markdown';

export const GET: RequestHandler = () =>
	new Response(buildLlmsFull(), {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=300'
		}
	});
