'use client';

import { useAtom } from 'jotai';
import { useHydrateAtoms } from 'jotai/utils';
import { useEffect } from 'react';
import { workspaceAtom } from '../atoms/current-workspace';

/** Exposes the signed-in user's workspace, resolved on the server, to the client. */
export function WorkspaceProvider({
	workspace,
	children
}: {
	workspace: string;
	children: React.ReactNode;
}) {
	useHydrateAtoms([[workspaceAtom, workspace]]);
	const [, setWorkspace] = useAtom(workspaceAtom);

	useEffect(() => {
		setWorkspace(workspace);
	}, [workspace, setWorkspace]);

	return <>{children}</>;
}
