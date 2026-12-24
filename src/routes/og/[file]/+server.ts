import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { renderHomeOg } from '#lib/og';

const CACHE_MS = 60 * 60 * 1000;
let cached: { expires: number; png: Uint8Array } | null = null;

function asArrayBuffer(png: Uint8Array): ArrayBuffer {
	return new Uint8Array(png).buffer;
}

export const GET: RequestHandler = async ({ params }) => {
	if (params.file !== 'home.png') {
		error(404, 'Image not found');
	}

	if (cached && cached.expires > Date.now()) {
		return new Response(asArrayBuffer(cached.png), {
			headers: {
				'Content-Type': 'image/png',
				'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400'
			}
		});
	}

	const png = await renderHomeOg();
	cached = { expires: Date.now() + CACHE_MS, png };

	return new Response(asArrayBuffer(png), {
		headers: {
			'Content-Type': 'image/png',
			'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400'
		}
	});
};
