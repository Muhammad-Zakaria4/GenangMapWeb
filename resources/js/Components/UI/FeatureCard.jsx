import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';

export default function FeatureCard({
    icon: Icon,
    title = '',
    description = '',
    href = '#',
    className = '',
}) {
    return (
        <Link
            href={href}
            className={`gm-card-hover group flex flex-col gap-3.5 rounded-card border border-border bg-surface p-5 shadow-card ${className}`}
        >
            <div className="flex w-full items-start justify-between">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-primary-tint text-primary">
                    {Icon && <Icon className="size-[22px]" />}
                </div>
                <ArrowUpRight className="gm-arrow-nudge-diag size-[18px] shrink-0 text-text-muted group-hover:text-primary" />
            </div>

            <div className="flex flex-col gap-1.5">
                <h3 className="text-base font-semibold leading-[22px] text-text-public">
                    {title}
                </h3>
                <p className="text-[13px] leading-[19px] text-text-muted">{description}</p>
            </div>
        </Link>
    );
}

