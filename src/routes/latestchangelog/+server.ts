import { redirect } from '@sveltejs/kit';

export function GET() {
	redirect(302, '/help/changelog/0-3-6');
}
