import { getTeamById } from '../data';

interface PlayerAvatarProps {
  name: string;
  teamId: string;
  size?: 'sm' | 'md' | 'lg';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function PlayerAvatar({ name, teamId, size = 'md' }: PlayerAvatarProps) {
  const team = getTeamById(teamId);
  const sizeClasses =
    size === 'sm'
      ? 'w-7 h-7 text-[10px]'
      : size === 'lg'
      ? 'w-11 h-11 text-sm'
      : 'w-9 h-9 text-xs';

  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: team.color }}
      className={`${sizeClasses} rounded-full shrink-0 flex items-center justify-center font-display font-bold text-white tracking-tight select-none`}
    >
      {getInitials(name)}
    </div>
  );
}
