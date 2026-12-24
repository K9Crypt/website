import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, type Plugin } from 'vite';
import { cacheControlForPath } from './src/lib/cache.ts';

function setStaticHeaders(
	req: { url?: string },
	res: { setHeader: (name: string, value: string) => void },
	next: () => void
) {
	const pathname = req.url?.split('?')[0] ?? '';

	if (pathname === '/.well-known/security.txt') {
		res.setHeader('Content-Type', 'text/plain; charset=utf-8');
	}

	const cacheControl = cacheControlForPath(pathname);
	if (cacheControl) res.setHeader('Cache-Control', cacheControl);

	next();
}

const staticHeadersPlugin: Plugin = {
	name: 'k9crypt-static-headers',
	configureServer(server) {
		server.middlewares.use(setStaticHeaders);
	},
	configurePreviewServer(server) {
		server.middlewares.use(setStaticHeaders);
	}
};

export default defineConfig({
	server: {
		allowedHosts: ['.opentunnel.xyz']
	},
	plugins: [
		staticHeadersPlugin,
		tailwindcss(),
		sveltekit({
			inlineStyleThreshold: 50000,
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// adapter-auto covers some environments; switch adapters when the deploy target is fixed.
			adapter: adapter()
		})
	]
});
