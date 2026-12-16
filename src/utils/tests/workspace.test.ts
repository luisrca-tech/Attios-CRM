import { describe, expect, it } from 'vitest';
import {
	type WorkspaceRoutingConfig,
	getSignedOutRedirectPath,
	getWorkspaceEntryUrl,
	getWorkspaceFromHost,
	getWorkspaceRedirectUrl,
	isValidWorkspaceName,
	parseWorkspaceRoutingConfig
} from '../workspace';

const singleHost: WorkspaceRoutingConfig = parseWorkspaceRoutingConfig({});

const localSubdomains: WorkspaceRoutingConfig = parseWorkspaceRoutingConfig({
	subdomains: 'true',
	rootDomain: 'localhost:3000'
});

const customDomain: WorkspaceRoutingConfig = parseWorkspaceRoutingConfig({
	subdomains: 'true',
	rootDomain: 'example.com'
});

describe('parseWorkspaceRoutingConfig', () => {
	it('defaults to single-host mode', () => {
		expect(singleHost.subdomainsEnabled).toBe(false);
	});

	it('only enables subdomains for the literal "true"', () => {
		expect(
			parseWorkspaceRoutingConfig({ subdomains: 'false' }).subdomainsEnabled
		).toBe(false);
		expect(
			parseWorkspaceRoutingConfig({ subdomains: '1' }).subdomainsEnabled
		).toBe(false);
		expect(localSubdomains.subdomainsEnabled).toBe(true);
	});

	it('stays single-host when the root domain has no hostname', () => {
		expect(
			parseWorkspaceRoutingConfig({ subdomains: 'true', rootDomain: ':3000' })
				.subdomainsEnabled
		).toBe(false);
	});

	it('stays single-host when subdomains are enabled without a root domain', () => {
		const config = parseWorkspaceRoutingConfig({ subdomains: 'true' });
		expect(config.subdomainsEnabled).toBe(false);
		expect(
			getWorkspaceRedirectUrl({
				host: 'attios-crm.vercel.app',
				workspace: 'acme',
				config
			})
		).toBeNull();
	});

	it('normalizes the root domain', () => {
		expect(
			parseWorkspaceRoutingConfig({
				subdomains: 'true',
				rootDomain: ' https://Example.com/ '
			}).rootDomain
		).toBe('example.com');
	});
});

describe('getWorkspaceFromHost', () => {
	describe('single-host mode (default)', () => {
		it.each([
			'attios-crm.vercel.app',
			'attios-crm-dev.vercel.app',
			'attios-crm-git-fix-single-host-luisrca-tech.vercel.app',
			'attios-crm-abc123-luisrca-tech.vercel.app',
			'acme.localhost:3000',
			'localhost:3000',
			'acme.example.com',
			'www.example.com',
			''
		])('never reads a workspace from %s', (host) => {
			expect(getWorkspaceFromHost(host, singleHost)).toBeNull();
		});
	});

	describe('subdomain mode on localhost', () => {
		it('reads the workspace from acme.localhost:3000', () => {
			expect(getWorkspaceFromHost('acme.localhost:3000', localSubdomains)).toBe(
				'acme'
			);
		});

		it('returns null on the bare localhost:3000', () => {
			expect(
				getWorkspaceFromHost('localhost:3000', localSubdomains)
			).toBeNull();
		});

		it('ignores host case', () => {
			expect(getWorkspaceFromHost('ACME.localhost:3000', localSubdomains)).toBe(
				'acme'
			);
		});

		it('ignores vercel.app hosts that do not match the root domain', () => {
			expect(
				getWorkspaceFromHost('attios-crm.vercel.app', localSubdomains)
			).toBeNull();
		});
	});

	describe('subdomain mode on a custom domain', () => {
		it('reads the workspace from acme.example.com', () => {
			expect(getWorkspaceFromHost('acme.example.com', customDomain)).toBe(
				'acme'
			);
		});

		it('reads the workspace when the host has a port', () => {
			expect(getWorkspaceFromHost('acme.example.com:443', customDomain)).toBe(
				'acme'
			);
		});

		it('returns null on the apex domain', () => {
			expect(getWorkspaceFromHost('example.com', customDomain)).toBeNull();
		});

		it('returns null for www', () => {
			expect(getWorkspaceFromHost('www.example.com', customDomain)).toBeNull();
		});

		it('returns null for nested subdomains', () => {
			expect(getWorkspaceFromHost('a.b.example.com', customDomain)).toBeNull();
		});

		it('returns null for lookalike domains', () => {
			expect(
				getWorkspaceFromHost('acme.notexample.com', customDomain)
			).toBeNull();
			expect(getWorkspaceFromHost('acmeexample.com', customDomain)).toBeNull();
		});

		it('returns null for vercel.app hosts', () => {
			expect(
				getWorkspaceFromHost('attios-crm.vercel.app', customDomain)
			).toBeNull();
		});
	});
});

describe('getWorkspaceRedirectUrl', () => {
	describe('single-host mode', () => {
		it('never redirects when the user already has a workspace', () => {
			expect(
				getWorkspaceRedirectUrl({
					host: 'attios-crm.vercel.app',
					workspace: 'acme',
					config: singleHost
				})
			).toBeNull();
		});
	});

	describe('subdomain mode', () => {
		it('does not redirect when the host matches the workspace', () => {
			expect(
				getWorkspaceRedirectUrl({
					host: 'acme.localhost:3000',
					workspace: 'acme',
					config: localSubdomains
				})
			).toBeNull();
		});

		it('redirects to the workspace subdomain over http on localhost', () => {
			expect(
				getWorkspaceRedirectUrl({
					host: 'localhost:3000',
					workspace: 'acme',
					config: localSubdomains
				})
			).toBe('http://acme.localhost:3000/');
		});

		it('redirects to the workspace subdomain over https on a custom domain', () => {
			expect(
				getWorkspaceRedirectUrl({
					host: 'other.example.com',
					workspace: 'acme',
					config: customDomain
				})
			).toBe('https://acme.example.com/');
		});
	});
});

describe('getWorkspaceEntryUrl', () => {
	it('stays on the same host in single-host mode', () => {
		expect(getWorkspaceEntryUrl('acme', singleHost)).toBe('/');
	});

	it('sends the user to sign in on the new subdomain on localhost', () => {
		expect(getWorkspaceEntryUrl('acme', localSubdomains)).toBe(
			'http://acme.localhost:3000/sign-in'
		);
	});

	it('sends the user to sign in on the new subdomain on a custom domain', () => {
		expect(getWorkspaceEntryUrl('acme', customDomain)).toBe(
			'https://acme.example.com/sign-in'
		);
	});
});

describe('getSignedOutRedirectPath', () => {
	it.each(['attios-crm.vercel.app', 'attios-crm-dev.vercel.app'])(
		'sends signed-out visitors on %s to sign in',
		(host) => {
			expect(getSignedOutRedirectPath(host, singleHost)).toBe('/sign-in');
		}
	);

	it('sends signed-out visitors on a workspace subdomain to sign in', () => {
		expect(
			getSignedOutRedirectPath('acme.localhost:3000', localSubdomains)
		).toBe('/sign-in');
	});

	it('sends signed-out visitors on the apex domain to sign up', () => {
		expect(getSignedOutRedirectPath('localhost:3000', localSubdomains)).toBe(
			'/sign-up'
		);
		expect(getSignedOutRedirectPath('example.com', customDomain)).toBe(
			'/sign-up'
		);
	});
});

describe('subdomain mode edge cases', () => {
	it.each([
		['trailing dot', 'acme.example.com.', customDomain, 'acme'],
		['trailing dots and port', 'acme.example.com..:3000', customDomain, 'acme'],
		['IP address', '127.0.0.1:3000', localSubdomains, null],
		['empty host', '', localSubdomains, null],
		['www on localhost', 'www.localhost:3000', localSubdomains, null]
	])('handles %s', (_, host, config, expected) => {
		expect(getWorkspaceFromHost(host, config)).toBe(expected);
	});

	it('ignores the port when matching the root domain', () => {
		expect(getWorkspaceFromHost('acme.localhost:3001', localSubdomains)).toBe(
			'acme'
		);
	});

	it.each(['.example.com', '*.example.com', 'example.com/app'])(
		'normalizes the root domain %s',
		(rootDomain) => {
			const config = parseWorkspaceRoutingConfig({
				subdomains: 'true',
				rootDomain
			});
			expect(config.rootDomain).toBe('example.com');
			expect(getWorkspaceFromHost('acme.example.com', config)).toBe('acme');
		}
	);

	it.each([
		['localhost', localSubdomains],
		['custom domain', customDomain]
	])(
		'redirects to a host that resolves back to the workspace on %s',
		(_, config) => {
			const redirectUrl = getWorkspaceRedirectUrl({
				host: 'other.unrelated.test',
				workspace: 'acme-1',
				config
			});
			expect(redirectUrl).not.toBeNull();
			const { host } = new URL(redirectUrl as string);
			expect(getWorkspaceFromHost(host, config)).toBe('acme-1');
			expect(
				getWorkspaceRedirectUrl({ host, workspace: 'acme-1', config })
			).toBeNull();
		}
	);

	it('matches workspaces case-insensitively', () => {
		expect(
			getWorkspaceRedirectUrl({
				host: 'acme.example.com',
				workspace: 'Acme',
				config: customDomain
			})
		).toBeNull();
	});

	it.each(['a.b', 'www', 'evil.com/#', 'with space', '-acme', ''])(
		'never builds a cross-host URL for the invalid workspace %j',
		(workspace) => {
			expect(
				getWorkspaceRedirectUrl({
					host: 'other.example.com',
					workspace,
					config: customDomain
				})
			).toBeNull();
			expect(getWorkspaceEntryUrl(workspace, customDomain)).toBe('/');
		}
	);
});

describe('isValidWorkspaceName', () => {
	it.each(['acme', 'acme-1', '123'])('accepts %s', (name) => {
		expect(isValidWorkspaceName(name)).toBe(true);
	});

	it.each([
		'',
		'www',
		'api',
		'app',
		'admin',
		'mail',
		'clerk',
		'accounts',
		'clkmail',
		'localhost',
		'Acme',
		'a.b',
		'-acme',
		'acme-',
		'a b',
		'a'.repeat(64)
	])('rejects %j', (name) => {
		expect(isValidWorkspaceName(name)).toBe(false);
	});
});
