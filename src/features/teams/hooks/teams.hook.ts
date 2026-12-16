import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '~/trpc/react';
import { getWorkspaceEntryUrl } from '~/utils/workspace';
import { workspaceRoutingConfig } from '~/utils/workspaceConfig';

type UseTeamsProps = {
	isFirstTeam?: boolean;
};

export const useTeams = ({ isFirstTeam = false }: UseTeamsProps) => {
	const router = useRouter();

	const createTeam = api.workspace.create.useMutation({
		onSuccess: (data) => {
			toast.success('Team and workspace created successfully!');
			if (isFirstTeam) {
				router.refresh();
				router.push(
					getWorkspaceEntryUrl(data.workspace, workspaceRoutingConfig)
				);
			}
		},
		onError: () => {
			toast.error('Failed to create team and workspace. Please try again.');
		}
	});

	return {
		createTeam
	};
};
