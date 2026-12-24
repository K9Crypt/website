export const EMAIL = 'hi@k9crypt.xyz';

export type SocialLink = {
	label: string;
	display: string;
	href: string;
};

export const SOCIALS: SocialLink[] = [
	{
		label: 'Github',
		display: 'github.com/k9crypt',
		href: 'https://github.com/k9crypt'
	},
	{
		label: 'X (Twitter)',
		display: 'x.com/k9crypt',
		href: 'https://x.com/k9crypt'
	},
	{
		label: 'Telegram',
		display: 't.me/k9crypt',
		href: 'https://t.me/k9crypt'
	}
];
