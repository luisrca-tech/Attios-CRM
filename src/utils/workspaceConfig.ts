import { parseWorkspaceRoutingConfig } from './workspace';

// Read the NEXT_PUBLIC_ variables directly instead of importing ~/env: this
// module is bundled for the browser, and ~/env would pull server variables
// (such as DATABASE_URL, inlined by next.config.js) into client chunks.
export const workspaceRoutingConfig = parseWorkspaceRoutingConfig({
	subdomains: process.env.NEXT_PUBLIC_WORKSPACE_SUBDOMAINS,
	rootDomain: process.env.NEXT_PUBLIC_WORKSPACE_ROOT_DOMAIN
});
