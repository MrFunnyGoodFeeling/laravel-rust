import { Badge } from '@/components/ui/badge';
import type { Role } from '@/types';

const variants = { guest: 'outline', member: 'secondary', admin: 'default' } as const;

export default function RoleBadge({ role }: { role: Role }) {
    return (
        <Badge variant={variants[role]} className="capitalize">
            {role}
        </Badge>
    );
}
