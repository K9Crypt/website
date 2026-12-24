import { EMAIL, SOCIALS } from '#lib/contact';
import { FAQ_ITEMS } from '#lib/seo';

export const HOME_HEADLINE = 'Private software, built in the open.';
export const HOME_DESCRIPTION =
	'K9Crypt is an open-source software company building tools for people who want privacy by default. We design encrypted applications and the libraries behind them, with an emphasis on local-first software, readable code, and security decisions you can verify yourself. Every release is public, MIT-licensed, and built to run on your own machine.';

const SITE_SUMMARY =
	'K9Crypt is an open-source software company building encrypted applications, libraries, and developer tools for private computing.';

const WHAT_WE_DO =
	'K9Crypt develops secure, local-first software under the MIT license. Its work spans encryption libraries, an encrypted NoSQL database, file and photo vaults, security middleware, and developer utilities. Source code is public on GitHub.';

const WHY_OPEN_SOURCE =
	'K9Crypt builds in the open because encrypted software should be verifiable, not taken on trust. Every release is public and readable, so anyone can inspect the implementation, audit the cryptography, run the software locally, and contribute fixes or improvements.';

const SECURITY_APPROACH =
	"K9Crypt's public encryption core is available in k9crypt (JavaScript) and k9crypt-go (Go). The k9crypt-go V5 AEAD stack derives a master key once with PBKDF2-HMAC-SHA512, derives per-message keys with HMAC-SHA512 over the master key, salt, and time metadata, and encrypts with AES-256-GCM by default or ChaCha20-Poly1305 when selected. K9Crypt tools are local-first: they run on your own machine, and the data you put into them stays on your device instead of being sent to K9Crypt servers. Report vulnerabilities privately by emailing hi@k9crypt.xyz or through https://github.com/K9Crypt; please do not open a public GitHub issue for security reports.";

const LICENSE_NOTE =
	'K9Crypt software is released under the MIT license unless stated otherwise in the repository.';

const MACHINE_ENDPOINTS = `- Compact index: https://k9crypt.xyz/llms.txt
- Full site content: https://k9crypt.xyz/llms-full.txt
- Home Markdown: https://k9crypt.xyz/index.md
- Sitemap: https://k9crypt.xyz/sitemap.xml
- Security contact: https://k9crypt.xyz/.well-known/security.txt`;

function faqMarkdown() {
	return FAQ_ITEMS.map((item) => `### ${item.question}\n${item.answer}`).join('\n\n');
}

function contactMarkdown() {
	const socials = SOCIALS.map((social) => `- ${social.label}: ${social.href}`).join('\n');
	return `- Email: ${EMAIL}\n${socials}`;
}

export function buildHomeMarkdown() {
	return `# K9Crypt

> ${SITE_SUMMARY}

## ${HOME_HEADLINE}

${HOME_DESCRIPTION}

## What K9Crypt does

${WHAT_WE_DO}

## Why K9Crypt builds in the open

${WHY_OPEN_SOURCE}

## Security approach

${SECURITY_APPROACH}

## FAQ

${faqMarkdown()}

## License

${LICENSE_NOTE}

## Contact

${contactMarkdown()}

## Machine-readable endpoints

${MACHINE_ENDPOINTS}
`;
}

export function buildLlmsFull() {
	return `# K9Crypt

> ${SITE_SUMMARY}

This is the full machine-readable overview of the K9Crypt website. For a compact index, see https://k9crypt.xyz/llms.txt.

## Home

### ${HOME_HEADLINE}

${HOME_DESCRIPTION}

## What K9Crypt does

${WHAT_WE_DO}

## Why K9Crypt builds in the open

${WHY_OPEN_SOURCE}

## Security approach

${SECURITY_APPROACH}

## FAQ

${faqMarkdown()}

## License

${LICENSE_NOTE}

## Contact

${contactMarkdown()}

## Machine-readable endpoints

${MACHINE_ENDPOINTS}
`;
}
