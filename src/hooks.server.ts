import { redirect, type Handle } from '@sveltejs/kit';
import { getTextDirection } from '$lib/paraglide/runtime';
import { paraglideMiddleware } from '$lib/paraglide/server';
import { sequence } from '@sveltejs/kit/hooks';

const handleMarkdownRedirect: Handle = ({ event, resolve }) => {
	const { pathname } = event.url;
	if (
		pathname.startsWith('/help/') &&
		event.request.headers.get('accept')?.includes('text/markdown')
	) {
		const slug = pathname.slice('/help/'.length);
		redirect(302, `/md/${slug}.md`);
	}
	return resolve(event);
};

// Pages that moved, so old links keep working
const movedPages: Record<string, string> = {
	'changelog/alpha-2': 'changelog/0-2-0'
};

const handleMovedPages: Handle = ({ event, resolve }) => {
	const match = event.url.pathname.match(/^(.*\/help\/)(.+?)\/?$/);
	const target = match && movedPages[match[2]];
	if (match && target) {
		redirect(301, `${match[1]}${target}${event.url.search}`);
	}
	return resolve(event);
};

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		event.request = request;

		return resolve(event, {
			transformPageChunk: ({ html }) =>
				html
					.replace('%paraglide.lang%', locale)
					.replace('%paraglide.dir%', getTextDirection(locale))
		});
	});

export const handle: Handle = sequence(handleMovedPages, handleMarkdownRedirect, handleParaglide);
