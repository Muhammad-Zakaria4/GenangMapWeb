import { Link } from '@inertiajs/react';

const VARIANT_CLASSES = {
    primary:
        'bg-primary text-white border border-primary hover:bg-primary-hover hover:border-primary-hover',
    outline:
        'bg-surface border-[1.5px] border-primary text-primary hover:bg-primary-tint hover:text-primary-hover',
    ghost: 'bg-surface border border-border text-text-public hover:bg-surface-soft hover:text-primary',
    danger:
        'bg-danger text-white border border-danger hover:bg-danger-hover hover:border-danger-hover',
};

const SIZE_CLASSES = {
    sm: 'h-10 px-4 text-sm gap-2',
    md: 'h-[50px] px-6 text-[15px] gap-2',
};

export default function Button({
    variant = 'primary',
    size = 'md',
    icon: Icon = null,
    pill = false,
    href = null,
    type = 'button',
    className = '',
    children,
    ...props
}) {
    const variantClass = VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary;
    const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.md;
    const radiusClass = pill ? 'rounded-pill' : 'rounded-control';
    const iconSize = size === 'sm' ? 'size-4' : 'size-[19px]';

    const classes = `inline-flex items-center justify-center font-semibold transition-[transform,background-color,border-color,color,opacity] duration-150 ease-out active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 cursor-pointer whitespace-nowrap ${variantClass} ${sizeClass} ${radiusClass} ${className}`;

    if (href) {
        return (
            <Link href={href} className={classes} {...props}>
                {Icon && <Icon className={`${iconSize} shrink-0`} />}
                <span>{children}</span>
            </Link>
        );
    }

    return (
        <button type={type} className={classes} {...props}>
            {Icon && <Icon className={`${iconSize} shrink-0`} />}
            <span>{children}</span>
        </button>
    );
}

