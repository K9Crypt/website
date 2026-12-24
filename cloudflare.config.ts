import { bindings, defineConfig } from '@cloudflare/config';

export default defineConfig({
	worker: {
		name: 'k9crypt-website',
		compatibilityDate: '2026-12-24',
		compatibilityFlags: ['nodejs_compat'],
		env: {
			GITHUB_TOKEN: bindings.secret()
		}
	}
});
