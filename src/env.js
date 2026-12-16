import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const env = createEnv({
	/**
	 * Specify your server-side environment variables schema here. This way you can ensure the app
	 * isn't built with invalid env vars.
	 */
	server: {
		DATABASE_URL: z.string().url(),
		CLERK_SECRET_KEY: z.string(),
		CLERK_FRONTEND_API: z.string(),
		NODE_ENV: z
			.enum(['development', 'test', 'production'])
			.default('development'),
		WEBHOOK_SECRET: z.string(),
		CC_TEST_REPORTER_ID: z.string(),
		UPLOADTHING_TOKEN: z.string()
	},

	/**
	 * Specify your client-side environment variables schema here. This way you can ensure the app
	 * isn't built with invalid env vars. To expose them to the client, prefix them with
	 * `NEXT_PUBLIC_`.
	 */
	client: {
		NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string(),
		// "true" serves each workspace on its own subdomain
		// ({workspace}.{NEXT_PUBLIC_WORKSPACE_ROOT_DOMAIN}). Unset or any other value
		// keeps single-host mode, required on hosts without wildcard subdomains
		// (vercel.app). Parsed by src/utils/workspace.ts.
		NEXT_PUBLIC_WORKSPACE_SUBDOMAINS: z.string().optional(),
		// Host (with optional port) under which workspace subdomains live.
		// Required for subdomain mode (e.g. localhost:3000 or example.com); without
		// it the app stays in single-host mode.
		NEXT_PUBLIC_WORKSPACE_ROOT_DOMAIN: z.string().optional()
	},

	/**
	 * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
	 * middlewares) or client-side so we need to destruct manually.
	 */
	runtimeEnv: {
		DATABASE_URL: process.env.DATABASE_URL,
		NODE_ENV: process.env.NODE_ENV,
		CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY,
		CLERK_FRONTEND_API: process.env.CLERK_FRONTEND_API,
		NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:
			process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
		NEXT_PUBLIC_WORKSPACE_SUBDOMAINS:
			process.env.NEXT_PUBLIC_WORKSPACE_SUBDOMAINS,
		NEXT_PUBLIC_WORKSPACE_ROOT_DOMAIN:
			process.env.NEXT_PUBLIC_WORKSPACE_ROOT_DOMAIN,
		WEBHOOK_SECRET: process.env.WEBHOOK_SECRET,
		CC_TEST_REPORTER_ID: process.env.CC_TEST_REPORTER_ID,
		UPLOADTHING_TOKEN: process.env.UPLOADTHING_TOKEN
	},
	/**
	 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially
	 * useful for Docker builds.
	 */
	skipValidation: !!process.env.SKIP_ENV_VALIDATION,
	/**
	 * Makes it so that empty strings are treated as undefined. `SOME_VAR: z.string()` and
	 * `SOME_VAR=''` will throw an error.
	 */
	emptyStringAsUndefined: true
});
