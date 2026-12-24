export const SITE_URL = 'https://k9crypt.xyz';
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const FAQ_ID = `${SITE_URL}/#faq`;

export type FaqItem = {
	question: string;
	answer: string;
};

export const FAQ_ITEMS: FaqItem[] = [
	{
		question: 'What is K9Crypt?',
		answer:
			'K9Crypt is an open-source software company that builds encrypted applications, libraries, and developer tools for private computing. Everything is developed in public on the K9Crypt GitHub organization.'
	},
	{
		question: 'What license does K9Crypt software use?',
		answer:
			'K9Crypt software is released under the MIT license. You can read, audit, use, and contribute to the source code, and every release is available on GitHub.'
	},
	{
		question: 'Where is my data stored?',
		answer:
			'K9Crypt tools are local-first. They run on your own machine, and the data you put into them stays on your device instead of being sent to K9Crypt servers. There is no account and no hosted data collection.'
	},
	{
		question: 'How do I report a security vulnerability?',
		answer:
			'Email hi@k9crypt.xyz with the affected software, a description of the issue, and the steps needed to reproduce it. Please report vulnerabilities privately instead of opening a public GitHub issue so the problem can be fixed before it is disclosed.'
	},
	{
		question: 'How can I contribute?',
		answer:
			'Visit github.com/k9crypt, explore the public repositories, and open an issue or pull request. Contributions, code reviews, and documentation fixes are welcome across the organization.'
	}
];

export const organizationNode = {
	'@type': 'Organization',
	'@id': ORGANIZATION_ID,
	name: 'K9Crypt',
	url: SITE_URL,
	logo: `${SITE_URL}/assets/logos/k9crypt-white.png`,
	description:
		'K9Crypt is an open-source software company building encrypted applications, libraries, and developer tools for private computing.',
	foundingDate: '2024',
	email: 'hi@k9crypt.xyz',
	sameAs: [
		'https://github.com/k9crypt',
		'https://x.com/k9crypt',
		'https://t.me/k9crypt',
		'https://www.npmjs.com/package/k9crypt'
	],
	knowsAbout: [
		'Open-source software',
		'Cryptography',
		'Encryption',
		'Privacy',
		'Local-first software',
		'Security engineering'
	],
	contactPoint: {
		'@type': 'ContactPoint',
		email: 'hi@k9crypt.xyz',
		contactType: 'general inquiries',
		availableLanguage: ['English']
	}
};

export const websiteNode = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	url: SITE_URL,
	name: 'K9Crypt',
	description: 'Open-source security tools for private computing.',
	inLanguage: 'en',
	publisher: {
		'@id': ORGANIZATION_ID
	}
};

export function buildFaqPage() {
	return {
		'@type': 'FAQPage',
		'@id': FAQ_ID,
		url: `${SITE_URL}/`,
		mainEntity: FAQ_ITEMS.map((item) => ({
			'@type': 'Question',
			name: item.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: item.answer
			}
		}))
	};
}

export function serializeJsonLd(graph: Record<string, unknown>[]) {
	return JSON.stringify({
		'@context': 'https://schema.org',
		'@graph': graph
	}).replace(/</g, '\\u003c');
}
