import '~/styles/globals.css';

import type { Metadata } from 'next';

import { auth } from '@clerk/nextjs/server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { BottomMenu } from '~/common/components/ui/BottomMenuNavigation';
import { SideMenu } from '~/common/components/ui/SideMenuNavigation';
import { WorkspaceProvider } from '~/common/providers/WorkspaceProvider';
import { api } from '~/trpc/server';
import {
	getSignedOutRedirectPath,
	getWorkspaceRedirectUrl
} from '~/utils/workspace';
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
	const headersList = headers();
	const host = headersList.get('host') ?? '';

	const { userId } = await auth();

	if (!userId) {
		redirect(getSignedOutRedirectPath(host, workspaceRoutingConfig));
	}

	const user = await api.user.getUserById(userId);

	if (!user?.workspaces) {
		redirect('/teams/create');
	}

	const workspace = user.workspaces.workspace;
	const redirectUrl = getWorkspaceRedirectUrl({
		host,
		workspace,
		config: workspaceRoutingConfig
	});

	if (redirectUrl) {
		redirect(redirectUrl);
	}

	return (
		<WorkspaceProvider workspace={workspace}>
			<div className="h-screen">
				<div className="flex w-full">
					<SideMenu />
					{children}
				</div>
				<BottomMenu />
			</div>
		</WorkspaceProvider>
	);
}
