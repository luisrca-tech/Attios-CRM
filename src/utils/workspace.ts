/**
 * Workspace routing.
 *
 * Two modes are supported:
 * - Single-host (default): the app is served from one host (for example
 *   `attios-crm.vercel.app`). The host never identifies a workspace; the
 *   workspace is the authenticated user's workspace, resolved on the server.
 * - Subdomain: each workspace lives on `{workspace}.{rootDomain}` (for example
 *   `acme.localhost:3000` or `acme.example.com`). Enabled only with
 *   `NEXT_PUBLIC_WORKSPACE_SUBDOMAINS=true` and `NEXT_PUBLIC_WORKSPACE_ROOT_DOMAIN`.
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

const normalizeHost = (value: string) =>
	value
		.trim()
		.toLowerCase()
		.replace(/^[a-z]+:\/\//, '')
		.replace(/\/.*$/, '')
		.replace(/^(\*?\.)+/, '')
		.replace(/\.+(?=:\d+$|$)/, '');

const WORKSPACE_NAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
// Hostnames commonly taken by explicit DNS records (web, API, mail, Clerk).
const RESERVED_WORKSPACE_NAMES = new Set([
	'www',
	'api',
	'app',
	'admin',
	'mail',
	'clerk',
	'accounts',
	'clkmail',
	'localhost'
]);

/**
 * A workspace name must be a single lowercase DNS label so that it can be a
 * subdomain and resolve back to itself from the host.
 */
export const isValidWorkspaceName = (name: string) =>
	WORKSPACE_NAME_PATTERN.test(name) && !RESERVED_WORKSPACE_NAMES.has(name);

const stripPort = (host: string) => host.replace(/:\d+$/, '');

const isLocalHostname = (hostname: string) =>
	hostname === 'localhost' || hostname.endsWith('.localhost');

/**
 * Subdomain mode needs both the flag and a root domain: guessing a root domain
 * would send users of a misconfigured deployment to a host that does not exist.
 */
export const parseWorkspaceRoutingConfig = ({
	subdomains,
	rootDomain
}: RawWorkspaceRoutingConfig): WorkspaceRoutingConfig => {
	const normalizedRootDomain = normalizeHost(rootDomain ?? '');
	return {
		subdomainsEnabled:
			subdomains?.trim() === 'true' && stripPort(normalizedRootDomain) !== '',
		rootDomain: normalizedRootDomain
	};
};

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
	return isValidWorkspaceName(label) ? label : null;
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
 * never redirects across hosts, and neither does an invalid workspace name.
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

	const name = workspace.toLowerCase();
	// A name that cannot be a subdomain would redirect forever (or off-site).
	if (!isValidWorkspaceName(name)) return null;
	if (getWorkspaceFromHost(host, config) === name) return null;

	return getWorkspaceSubdomainUrl(name, '/', config);
};

/**
 * Where to send a user right after their workspace is created. In subdomain
 * mode the new host has no session yet, so the user signs in there.
 */
export const getWorkspaceEntryUrl = (
	workspace: string,
	config: WorkspaceRoutingConfig
) => {
	const name = workspace.toLowerCase();
	return config.subdomainsEnabled && isValidWorkspaceName(name)
		? getWorkspaceSubdomainUrl(name, '/sign-in', config)
		: '/';
};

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
