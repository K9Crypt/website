import type { LayoutServerLoad } from './$types';
import { loadSolarIcons } from '#lib/icons/solar';

export const load: LayoutServerLoad = async () => {
	const solarIcons = await loadSolarIcons();

	return { solarIcons };
};
