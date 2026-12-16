import { env } from '~/env';
import { parseWorkspaceRoutingConfig } from './workspace';

export const workspaceRoutingConfig = parseWorkspaceRoutingConfig({
	subdomains: env.NEXT_PUBLIC_WORKSPACE_SUBDOMAINS,
	rootDomain: env.NEXT_PUBLIC_WORKSPACE_ROOT_DOMAIN
});
