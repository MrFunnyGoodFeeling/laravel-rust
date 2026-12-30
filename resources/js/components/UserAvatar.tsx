import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import type { User } from '@/types';

export default function UserAvatar({ user }: { user: User }) {
    return (
        <Avatar>
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
        </Avatar>
    );
}

function initials(name: string) {
    return name
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join('');
}
