import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { githubHeaders } from '#lib/github';

export type ReadmeResult = {
	html: string | null;
	error: string | null;
};

type ReadmeCacheEntry = {
	expires: number;
	html: string | null;
	markdown: string | null;
	error: string | null;
};

const README_CACHE_MS = 5 * 60 * 1000;
const README_URL = 'https://api.github.com/repos/K9Crypt/';

const readmeCache = new Map<string, ReadmeCacheEntry>();

const sanitizeOptions: sanitizeHtml.IOptions = {
	allowedTags: [
		'h1',
		'h2',
		'h3',
		'h4',
		'h5',
		'h6',
		'p',
		'a',
		'ul',
		'ol',
		'li',
		'blockquote',
		'pre',
		'code',
		'table',
		'thead',
		'tbody',
		'tr',
		'th',
		'td',
		'hr',
		'br',
		'strong',
		'em',
		'del',
		'img'
	],
	allowedAttributes: {
		a: ['href', 'title', 'rel', 'target'],
		img: ['src', 'alt', 'title', 'loading', 'referrerpolicy'],
		th: ['align'],
		td: ['align']
	},
	allowedSchemes: ['http', 'https', 'mailto'],
	allowProtocolRelative: false,
	transformTags: {
		a: (tagName, attributes) => ({
			tagName,
			attribs: {
				...attributes,
				rel: 'noopener noreferrer',
				target: '_blank'
			}
		}),
		img: (tagName, attributes) => ({
			tagName,
			attribs: {
				...attributes,
				loading: 'lazy',
				referrerpolicy: 'no-referrer'
			}
		})
	}
};

export function renderMarkdown(markdown: string) {
	const rendered = marked.parse(markdown, { async: false, gfm: true });
	return sanitizeHtml(rendered, sanitizeOptions)
		.replaceAll('<table>', '<div class="readme-table"><table>')
		.replaceAll('</table>', '</table></div>');
}

async function getReadmeData(repoName: string): Promise<ReadmeCacheEntry> {
	const cached = readmeCache.get(repoName);
	if (cached && cached.expires > Date.now()) return cached;

	const cacheResult = (entry: Omit<ReadmeCacheEntry, 'expires'>) => {
		const result: ReadmeCacheEntry = { expires: Date.now() + README_CACHE_MS, ...entry };
		readmeCache.set(repoName, result);
		return result;
	};

	try {
		const response = await fetch(`${README_URL}${encodeURIComponent(repoName)}/readme`, {
			headers: githubHeaders('application/vnd.github.raw+json')
		});

		if (response.status === 404) {
			return cacheResult({ html: null, markdown: null, error: null });
		}

		let markdown: string | null = null;

		if (response.ok) {
			markdown = await response.text();
		} else {
			const rawResponse = await fetch(
				`https://raw.githubusercontent.com/K9Crypt/${encodeURIComponent(repoName)}/HEAD/README.md`,
				{ headers: { 'User-Agent': 'k9crypt-website' } }
			);

			if (rawResponse.ok) markdown = await rawResponse.text();
		}

		if (markdown === null) {
			throw new Error(`GitHub README request responded with ${response.status}`);
		}

		const html = renderMarkdown(markdown);

		return cacheResult({ html, markdown, error: null });
	} catch (error) {
		console.warn(`Unable to load README for ${repoName}`, error);
		if (cached) return cached;

		return {
			expires: 0,
			html: null,
			markdown: null,
			error: 'The README could not be loaded from Github right now.'
		};
	}
}

export async function fetchProjectReadme(repoName: string): Promise<ReadmeResult> {
	const data = await getReadmeData(repoName);
	return { html: data.html, error: data.error };
}

export async function fetchProjectReadmeMarkdown(
	repoName: string
): Promise<{ markdown: string | null; error: string | null }> {
	const data = await getReadmeData(repoName);
	return { markdown: data.markdown, error: data.error };
}
