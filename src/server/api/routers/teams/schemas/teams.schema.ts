import { z } from 'zod';
import { isValidWorkspaceName } from '~/utils/workspace';

export const createTeamSchema = z.object({
	name: z.string().min(1, { message: 'Name is required' }),
	workspace: z
		.string()
		.min(1, { message: 'Workspace is required' })
		.refine(isValidWorkspaceName, {
			message:
				'Workspace must use lowercase letters, numbers and inner hyphens (max 63 characters, not a reserved name such as "www")'
		})
});
