# Create T3 App

This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with `create-t3-app`.

## What's next? How do I make an app with this?

We try to keep this project as simple as possible, so you can start with just the scaffolding we set up for you, and add additional things later when they become necessary.

If you are not familiar with the different technologies used in this project, please refer to the respective docs. If you still are in the wind, please join our [Discord](https://t3.gg/discord) and ask for help.

- [Next.js](https://nextjs.org)
- [NextAuth.js](https://next-auth.js.org)
- [Prisma](https://prisma.io)
- [Drizzle](https://orm.drizzle.team)
- [Tailwind CSS](https://tailwindcss.com)
- [tRPC](https://trpc.io)

## Workspace routing

Each user belongs to one workspace. How the app finds it depends on two optional
environment variables (see `src/utils/workspace.ts`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_WORKSPACE_SUBDOMAINS` | `false` | `true` serves each workspace on its own subdomain. |
| `NEXT_PUBLIC_WORKSPACE_ROOT_DOMAIN` | unset | Host under which workspace subdomains live, e.g. `localhost:3000`. Required for subdomain mode; without it the app stays single-host. |

- **Single-host mode (default).** Used on Vercel (`attios-crm.vercel.app`,
  `attios-crm-dev.vercel.app` and preview URLs), which has no wildcard
  subdomains. The host never identifies a workspace: the server resolves the
  signed-in user's workspace from the database and every redirect stays on the
  same host.
- **Subdomain mode.** Set `NEXT_PUBLIC_WORKSPACE_SUBDOMAINS=true` with
  `NEXT_PUBLIC_WORKSPACE_ROOT_DOMAIN=localhost:3000` locally to use
  `acme.localhost:3000`, or with `example.com` on a custom domain with a
  wildcard DNS record. Users on another workspace's subdomain are redirected to
  their own. The request `Host` header must reach the app unchanged.
- Workspace names must be lowercase DNS labels (letters, digits, inner
  hyphens, at most 63 characters), and a few names such as `www`, `api` and
  `clerk` are reserved. The form and the server enforce this in both modes.

## Learn More

To learn more about the [T3 Stack](https://create.t3.gg/), take a look at the following resources:

- [Documentation](https://create.t3.gg/)
- [Learn the T3 Stack](https://create.t3.gg/en/faq#what-learning-resources-are-currently-available) — Check out these awesome tutorials

You can check out the [create-t3-app GitHub repository](https://github.com/t3-oss/create-t3-app) — your feedback and contributions are welcome!

## How do I deploy this?

Follow our deployment guides for [Vercel](https://create.t3.gg/en/deployment/vercel), [Netlify](https://create.t3.gg/en/deployment/netlify) and [Docker](https://create.t3.gg/en/deployment/docker) for more information.
