import type { IconifyJSON } from '@iconify/types';

export const SOLAR_ICON_NAMES = [
	'arrow-right-bold',
	'arrow-right-up-bold',
	'close-circle-bold',
	'code-square-bold',
	'hamburger-menu-bold'
] as const;

type SolarCollection = {
	prefix?: string;
	total?: number;
	categories?: Record<string, string[]>;
	hidden?: string[];
	aliases?: Record<string, string>;
};

const COLLECTION_URL = 'https://api.iconify.design/collection?prefix=solar';
const ICONS_URL = 'https://api.iconify.design/solar.json?icons=';

let collectionCache: SolarCollection | null = null;
let iconsCache: IconifyJSON | null = null;
let request: Promise<IconifyJSON | null> | null = null;

function resolveIconIds(collection: SolarCollection | null, names: readonly string[]): string[] {
	const requested = names.map((name) => name.replace(/^solar:/, ''));

	if (!collection?.total) return requested;

	const known = new Set<string>([
		...Object.values(collection.categories ?? {}).flat(),
		...(collection.hidden ?? [])
	]);
	const aliases = collection.aliases ?? {};

	return requested.filter((name) => known.has(name) || name in aliases);
}

export async function loadSolarIcons(): Promise<IconifyJSON | null> {
	if (iconsCache) return iconsCache;
	if (request) return request;

	request = (async () => {
		try {
			if (!collectionCache) {
				const collectionResponse = await fetch(COLLECTION_URL);
				if (collectionResponse.ok) {
					collectionCache = (await collectionResponse.json()) as SolarCollection;
				}
			}

			const ids = resolveIconIds(collectionCache, SOLAR_ICON_NAMES);
			const iconResponse = await fetch(`${ICONS_URL}${ids.join(',')}`);

			if (!iconResponse.ok) return null;

			const data = (await iconResponse.json()) as IconifyJSON;
			if (!data.icons || Object.keys(data.icons).length === 0) return null;

			iconsCache = data;
			return data;
		} catch (error) {
			console.warn('Unable to load Solar icons from the Iconify API', error);
			return null;
		} finally {
			request = null;
		}
	})();

	return request;
}
