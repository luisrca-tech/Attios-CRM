'use client';

import { useEffect, useState } from 'react';
import { getWorkspaceFromHost } from '~/utils/workspace';
import { workspaceRoutingConfig } from '~/utils/workspaceConfig';

/**
 * Workspace encoded in the current host. Always null in single-host mode; use
 * `workspaceAtom` for the signed-in user's workspace.
 */
export function useWorkspace() {
	const [workspace, setWorkspace] = useState<string | null>(null);

	useEffect(() => {
		setWorkspace(
			getWorkspaceFromHost(window.location.host, workspaceRoutingConfig)
		);
	}, []);

	return { workspace };
}
