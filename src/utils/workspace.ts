/**
 * Workspace routing.
 *
 * Two modes are supported:
 * - Single-host (default): the app is served from one host (for example
 *   `attios-crm.vercel.app`). The host never identifies a workspace; the
 *   workspace is the authenticated user's workspace, resolved on the server.
 * - Subdomain: each workspace lives on `{workspace}.{rootDomain}` (for example
 *   `acme.localhost:3000` or `acme.example.com`). Enabled only with
 *   `NEXT_PUBLIC_WORKSPACE_SUBDOMAINS=true`.
 *
 * Everything here is pure so it can be unit tested without env or request state.
 */

export type WorkspaceRoutingConfig = {
	subdomainsEnabled: boolean;
	/** Host (with optional port) under which workspace subdomains live. */
	rootDomain: string;
};

export type RawWorkspaceRoutingConfig = {
	subdomains?: string;
	rootDomain?: string;
};

const DEFAULT_ROOT_DOMAIN = 'localhost:3000';

const normalizeHost = (value: string) =>
	value
		.trim()
		.toLowerCase()
		.replace(/^[a-z]+:\/\//, '')
		.replace(/\/.*$/, '');

const stripPort = (host: string) => host.replace(/:\d+$/, '');

const isLocalHostname = (hostname: string) =>
	hostname === 'localhost' || hostname.endsWith('.localhost');

export const parseWorkspaceRoutingConfig = ({
	subdomains,
	rootDomain
}: RawWorkspaceRoutingConfig): WorkspaceRoutingConfig => ({
	subdomainsEnabled: subdomains?.trim() === 'true',
	rootDomain: normalizeHost(rootDomain ?? '') || DEFAULT_ROOT_DOMAIN
});

/**
 * Returns the workspace encoded in the request host, or null when the host
 * does not carry one. Always null in single-host mode.
 */
export const getWorkspaceFromHost = (
	host: string,
	config: WorkspaceRoutingConfig
): string | null => {
	if (!config.subdomainsEnabled) return null;

	const hostname = stripPort(normalizeHost(host));
	const rootHostname = stripPort(config.rootDomain);
	const suffix = `.${rootHostname}`;

	if (!hostname.endsWith(suffix)) return null;

	const label = hostname.slice(0, -suffix.length);
	if (!label || label.includes('.') || label === 'www') return null;

	return label;
};

/** Absolute URL of a path on a workspace subdomain. */
export const getWorkspaceSubdomainUrl = (
	workspace: string,
	path: string,
	config: WorkspaceRoutingConfig
) => {
	const protocol = isLocalHostname(stripPort(config.rootDomain))
		? 'http'
		: 'https';
	return `${protocol}://${workspace}.${config.rootDomain}${path}`;
};

/**
 * Where a signed-in user with a workspace must be sent when the current host
 * does not belong to that workspace. Null means "stay here". Single-host mode
 * never redirects across hosts.
 */
export const getWorkspaceRedirectUrl = ({
	host,
	workspace,
	config
}: {
	host: string;
	workspace: string;
	config: WorkspaceRoutingConfig;
}): string | null => {
	if (!config.subdomainsEnabled) return null;
	if (getWorkspaceFromHost(host, config) === workspace) return null;
	return getWorkspaceSubdomainUrl(workspace, '/', config);
};

/**
 * Where to send a user right after their workspace is created. In subdomain
 * mode the new host has no session yet, so the user signs in there.
 */
export const getWorkspaceEntryUrl = (
	workspace: string,
	config: WorkspaceRoutingConfig
) =>
	config.subdomainsEnabled
		? getWorkspaceSubdomainUrl(workspace, '/sign-in', config)
		: '/';

/**
 * Where a signed-out visitor of the app goes. On the apex domain of subdomain
 * mode they sign up; on a workspace subdomain they already belong to a
 * workspace, and in single-host mode returning users are the common case, so
 * both sign in.
 */
export const getSignedOutRedirectPath = (
	host: string,
	config: WorkspaceRoutingConfig
) =>
	config.subdomainsEnabled && !getWorkspaceFromHost(host, config)
		? '/sign-up'
		: '/sign-in';
