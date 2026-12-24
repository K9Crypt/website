import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fetchOrgProjects } from '#lib/projects';
import { renderHomeOg, renderProjectOg, renderProjectsOg } from '#lib/og';

const CACHE_MS = 60 * 60 * 1000;
const imageCache = new Map<string, { expires: number; png: Uint8Array }>();

function asArrayBuffer(png: Uint8Array): ArrayBuffer {
	return new Uint8Array(png).buffer;
}

export const GET: RequestHandler = async ({ params }) => {
	if (!params.file.endsWith('.png')) {
		error(404, 'Image not found');
	}

	const slug = params.file.slice(0, -4);
	const cached = imageCache.get(slug);

	if (cached && cached.expires > Date.now()) {
		return new Response(asArrayBuffer(cached.png), {
			headers: {
				'Content-Type': 'image/png',
				'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400'
			}
		});
	}

	let png: Uint8Array;

	if (slug === 'home') {
		png = await renderHomeOg();
	} else if (slug === 'projects') {
		png = await renderProjectsOg();
	} else {
		const { projects } = await fetchOrgProjects();
		const project = projects.find((item) => item.name === slug);

		if (!project) {
			error(404, 'OG image not found');
		}

		png = await renderProjectOg(project);
	}

	imageCache.set(slug, { expires: Date.now() + CACHE_MS, png });

	return new Response(asArrayBuffer(png), {
		headers: {
			'Content-Type': 'image/png',
			'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400'
		}
	});
};
