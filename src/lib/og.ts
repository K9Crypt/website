import satori from '@cf-wasm/satori';
import { Resvg } from '@cf-wasm/resvg';
import sans400Inline from './og-assets/ibm-plex-sans-latin-400-normal.woff?inline';
import sans500Inline from './og-assets/ibm-plex-sans-latin-500-normal.woff?inline';
import mono400Inline from './og-assets/ibm-plex-mono-latin-400-normal.woff?inline';
import mono500Inline from './og-assets/ibm-plex-mono-latin-500-normal.woff?inline';
import logoInline from './og-assets/k9crypt-white.png?inline';
import type { Project } from '#lib/projects';

const palette = {
	canvas: '#0D0E0A',
	panel: '#141611',
	hairline: '#272B20',
	ink: '#EDEDEC',
	muted: '#888C82',
	volt: '#B9F21B'
} as const;

type OgNode = {
	type: string;
	props: {
		style?: Record<string, string | number>;
		children?: OgNode | OgNode[] | string;
		[key: string]: unknown;
	};
};

function dataUrlToArrayBuffer(dataUrl: string): ArrayBuffer {
	const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);

	for (let i = 0; i < binary.length; i += 1) {
		bytes[i] = binary.charCodeAt(i);
	}

	return bytes.buffer;
}

let fontsCache: Parameters<typeof satori>[1]['fonts'] | null = null;

function getFonts(): NonNullable<Parameters<typeof satori>[1]['fonts']> {
	if (!fontsCache) {
		fontsCache = [
			{
				name: 'IBM Plex Sans',
				data: dataUrlToArrayBuffer(sans400Inline),
				weight: 400,
				style: 'normal'
			},
			{
				name: 'IBM Plex Sans',
				data: dataUrlToArrayBuffer(sans500Inline),
				weight: 500,
				style: 'normal'
			},
			{
				name: 'IBM Plex Mono',
				data: dataUrlToArrayBuffer(mono400Inline),
				weight: 400,
				style: 'normal'
			},
			{
				name: 'IBM Plex Mono',
				data: dataUrlToArrayBuffer(mono500Inline),
				weight: 500,
				style: 'normal'
			}
		];
	}

	return fontsCache;
}

function getLogo() {
	return logoInline;
}

function truncateDescription(description: string, maxLength = 130) {
	const clean = description.trim().replace(/\s+/g, ' ');

	if (clean.length <= maxLength) return clean;

	const cut = clean.slice(0, maxLength - 1);
	const lastSpace = cut.lastIndexOf(' ');
	const trimmed = lastSpace > 45 ? cut.slice(0, lastSpace) : cut;

	return `${trimmed.trimEnd()}…`;
}

function header(label: string): OgNode {
	return {
		type: 'div',
		props: {
			style: {
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				width: '100%'
			},
			children: [
				{
					type: 'div',
					props: {
						style: { display: 'flex', alignItems: 'center' },
						children: [
							{
								type: 'img',
								props: {
									src: getLogo(),
									width: 46,
									height: 46,
									style: { width: '46px', height: '46px', objectFit: 'contain' }
								}
							},
							{
								type: 'div',
								props: {
									style: { display: 'flex', alignItems: 'center', marginLeft: '14px' },
									children: [
										{
											type: 'div',
											props: {
												style: {
													display: 'flex',
													width: '8px',
													height: '8px',
													borderRadius: '999px',
													background: palette.volt,
													marginRight: '12px'
												}
											}
										},
										{
											type: 'div',
											props: {
												style: {
													display: 'flex',
													fontFamily: 'IBM Plex Mono',
													fontWeight: 500,
													fontSize: '20px',
													letterSpacing: '2.5px',
													color: palette.ink
												},
												children: 'K9CRYPT'
											}
										}
									]
								}
							}
						]
					}
				},
				{
					type: 'div',
					props: {
						style: {
							display: 'flex',
							fontFamily: 'IBM Plex Mono',
							fontWeight: 400,
							fontSize: '16px',
							letterSpacing: '1px',
							color: palette.muted
						},
						children: label
					}
				}
			]
		}
	};
}

function footer(left: string, right: string): OgNode {
	return {
		type: 'div',
		props: {
			style: {
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				width: '100%',
				paddingTop: '20px',
				borderTop: `1px solid ${palette.hairline}`,
				fontFamily: 'IBM Plex Mono',
				fontWeight: 400,
				fontSize: '16px'
			},
			children: [
				{
					type: 'div',
					props: {
						style: { display: 'flex', color: palette.ink },
						children: left
					}
				},
				{
					type: 'div',
					props: {
						style: { display: 'flex', color: palette.muted },
						children: right
					}
				}
			]
		}
	};
}

function chip(label: string, value: string): OgNode {
	return {
		type: 'div',
		props: {
			style: {
				display: 'flex',
				alignItems: 'center',
				padding: '10px 16px',
				marginRight: '12px',
				border: `1px solid ${palette.hairline}`,
				borderRadius: '8px',
				background: palette.panel
			},
			children: [
				{
					type: 'div',
					props: {
						style: {
							display: 'flex',
							marginRight: '12px',
							fontFamily: 'IBM Plex Mono',
							fontWeight: 400,
							fontSize: '13px',
							letterSpacing: '1.5px',
							color: palette.muted
						},
						children: label
					}
				},
				{
					type: 'div',
					props: {
						style: {
							display: 'flex',
							fontFamily: 'IBM Plex Mono',
							fontWeight: 500,
							fontSize: '17px',
							color: palette.ink
						},
						children: value
					}
				}
			]
		}
	};
}

type OgContent = {
	label: string;
	eyebrow?: string;
	lines: string[];
	titleFont?: 'IBM Plex Sans' | 'IBM Plex Mono';
	titleSize?: number;
	titleTracking?: string;
	description?: string;
	meta?: { label: string; value: string }[];
	footerLeft: string;
	footerRight: string;
};

function buildFrame(content: OgContent): OgNode {
	const titleFont = content.titleFont ?? 'IBM Plex Sans';
	const titleSize = content.titleSize ?? 72;

	return {
		type: 'div',
		props: {
			style: {
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				width: '1200px',
				height: '630px',
				padding: '52px 64px',
				boxSizing: 'border-box',
				background: palette.canvas,
				color: palette.ink,
				fontFamily: 'IBM Plex Sans'
			},
			children: [
				header(content.label),
				{
					type: 'div',
					props: {
						style: {
							display: 'flex',
							flexDirection: 'column',
							justifyContent: 'center',
							flexGrow: 1,
							paddingTop: '24px',
							paddingBottom: '24px'
						},
						children: [
							...(content.eyebrow
								? [
										{
											type: 'div',
											props: {
												style: {
													display: 'flex',
													marginBottom: '18px',
													fontFamily: 'IBM Plex Mono',
													fontWeight: 400,
													fontSize: '16px',
													letterSpacing: '0.5px',
													color: palette.muted
												},
												children: content.eyebrow
											}
										} satisfies OgNode
									]
								: []),
							{
								type: 'div',
								props: {
									style: {
										display: 'flex',
										flexDirection: 'column',
										fontFamily: titleFont,
										fontWeight: 500,
										fontSize: `${titleSize}px`,
										lineHeight: 1.04,
										letterSpacing: content.titleTracking ?? '-0.035em',
										color: palette.ink
									},
									children: content.lines.map((line): OgNode => ({
										type: 'div',
										props: {
											style: { display: 'flex' },
											children: line
										}
									}))
								}
							},
							...(content.description
								? [
										{
											type: 'div',
											props: {
												style: {
													display: 'flex',
													maxWidth: '1000px',
													marginTop: '24px',
													fontFamily: 'IBM Plex Sans',
													fontWeight: 400,
													fontSize: '26px',
													lineHeight: 1.45,
													color: palette.muted
												},
												children: content.description
											}
										} satisfies OgNode
									]
								: []),
							...(content.meta?.length
								? [
										{
											type: 'div',
											props: {
												style: {
													display: 'flex',
													alignItems: 'center',
													marginTop: '30px'
												},
												children: content.meta.map((item) => chip(item.label, item.value))
											}
										} satisfies OgNode
									]
								: [])
						]
					}
				},
				footer(content.footerLeft, content.footerRight)
			]
		}
	};
}

export function buildHomeOgContent(): OgContent {
	return {
		label: 'k9crypt.xyz',
		lines: ['Private software,', 'built in the open.'],
		titleSize: 74,
		description: 'Open-source security tools and libraries for private computing.',
		footerLeft: 'Open source / MIT licensed',
		footerRight: 'github.com/k9crypt'
	};
}

export function buildProjectsOgContent(): OgContent {
	return {
		label: 'k9crypt.xyz',
		eyebrow: 'PUBLIC REPOSITORIES',
		lines: ['Open-source', 'projects'],
		titleSize: 74,
		description: 'Encrypted applications, libraries, and developer tools built in the open.',
		footerLeft: 'Open source / MIT licensed',
		footerRight: 'github.com/k9crypt'
	};
}

export function buildProjectOgContent(project: Project): OgContent {
	return {
		label: 'PROJECT',
		eyebrow: `github.com/K9Crypt/${project.name}`,
		lines: [project.name],
		titleFont: 'IBM Plex Mono',
		titleSize: 76,
		titleTracking: '-0.05em',
		description: truncateDescription(project.description),
		meta: [
			{ label: 'LANGUAGE', value: project.language ?? '—' },
			{ label: 'LICENSE', value: project.license ?? 'No license' }
		],
		footerLeft: 'K9Crypt',
		footerRight: 'k9crypt.xyz'
	};
}

async function renderContent(content: OgContent): Promise<Uint8Array> {
	const svg = await satori(buildFrame(content), {
		width: 1200,
		height: 630,
		fonts: getFonts()
	});

	const resvg = await Resvg.async(svg, { fitTo: { mode: 'width', value: 1200 } });

	try {
		const rendered = resvg.render();

		try {
			return rendered.asPng().slice();
		} finally {
			rendered.free();
		}
	} finally {
		resvg.free();
	}
}

export function renderHomeOg() {
	return renderContent(buildHomeOgContent());
}

export function renderProjectsOg() {
	return renderContent(buildProjectsOgContent());
}

export function renderProjectOg(project: Project) {
	return renderContent(buildProjectOgContent(project));
}
