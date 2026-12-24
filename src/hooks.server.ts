import type { Handle } from '@sveltejs/kit/hooks';
import { cacheControlForPath } from '#lib/cache';

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);

	if (event.url.pathname === '/.well-known/security.txt') {
		response.headers.set('Content-Type', 'text/plain; charset=utf-8');
	}

	const cacheControl = cacheControlForPath(event.url.pathname);
	const existing = response.headers.get('cache-control');

	if (response.status === 200 && cacheControl && (!existing || existing === 'no-cache')) {
		response.headers.set('Cache-Control', cacheControl);
	}

	return response;
};
