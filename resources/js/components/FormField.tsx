import type { ComponentProps, ReactNode } from 'react';

import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface Props extends ComponentProps<typeof Input> {
    label: string;
    name: string;
    error?: string;
    action?: ReactNode;
}

export default function FormField({ label, name, error, action, id = name, ...props }: Props) {
    return (
        <Field data-invalid={error ? true : undefined}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <div className="relative">
                <Input
                    id={id}
                    name={name}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-error` : undefined}
                    {...props}
                />
                {action && <div className="absolute inset-y-0 right-1 flex items-center">{action}</div>}
            </div>
            <FieldError id={`${id}-error`}>{error}</FieldError>
        </Field>
    );
}
