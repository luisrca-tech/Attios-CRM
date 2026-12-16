import { describe, expect, it } from 'vitest';
import { createTeamSchema } from '../schemas/teams.schema';

const workspaceSchema = createTeamSchema.shape.workspace;

describe('createTeamSchema workspace', () => {
	it.each(['acme', 'acme-1'])('accepts %s', (workspace) => {
		expect(workspaceSchema.safeParse(workspace).success).toBe(true);
	});

	it.each(['', 'Acme', 'a.b', 'www', 'clerk', 'a'.repeat(64)])(
		'rejects %j',
		(workspace) => {
			expect(workspaceSchema.safeParse(workspace).success).toBe(false);
		}
	);
});
