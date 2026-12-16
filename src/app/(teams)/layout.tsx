import '~/styles/globals.css';

import { auth } from '@clerk/nextjs/server';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { api } from '~/trpc/server';
import { getWorkspaceRedirectUrl } from '~/utils/workspace';
import { workspaceRoutingConfig } from '~/utils/workspaceConfig';

export const metadata: Metadata = {
	title: 'Attios',
	description:
		'Attios CRM: Sell products and services, manage your leads, and allow them to search for offerings with ease.',
	icons: [{ rel: 'icon', url: '/favicon.svg' }]
};

export default async function RootLayout({
	children
}: Readonly<{ children: React.ReactNode }>) {
	const { userId } = await auth();

	if (!userId) {
		redirect('/sign-in');
	}

	const user = await api.user.getUserById(userId);

	if (!user) {
		redirect('/sign-in');
	}

	if (user.workspaces) {
		const host = headers().get('host') ?? '';
		redirect(
			getWorkspaceRedirectUrl({
				host,
				workspace: user.workspaces.workspace,
				config: workspaceRoutingConfig
			}) ?? '/'
		);
	}

	return <>{children}</>;
}
