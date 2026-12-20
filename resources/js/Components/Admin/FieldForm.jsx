import { ChevronDown, Lock } from 'lucide-react';

export default function FieldForm({
    id,
    label = '',
    type = 'text',
    value = '',
    onChange = undefined,
    options = [],
    placeholder = '',
    locked = false,
    lockedNote = 'Terisi otomatis dari laporan',
    maxLength = 300,
    error = null,
    className = '',
    ...props
}) {
    const fieldId = id || `field-${label.toLowerCase().replace(/\s+/g, '-')}`;

    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            <div className="flex items-center justify-between gap-2">
                <label htmlFor={fieldId} className="text-sm font-semibold text-text">
                    {label}
                </label>
                {locked && lockedNote && (
                    <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                        <Lock className="size-3" />
                        <span>{lockedNote}</span>
                    </span>
                )}
            </div>

            {type === 'select' ? (
                <div className="relative">
                    <select
                        id={fieldId}
                        value={value}
                        disabled={locked}
                        onChange={onChange}
                        className="h-11 w-full appearance-none rounded-control border border-border bg-surface pl-3.5 pr-9 text-sm text-text focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-soft disabled:text-text-muted"
                        {...props}
                    >
                        {options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-text-muted" />
                </div>
            ) : type === 'textarea' ? (
                <div
                    className={`flex flex-col rounded-control border border-border px-3.5 py-2.5 focus-within:border-primary ${
                        locked ? 'bg-surface-soft' : 'bg-surface'
                    }`}
                >
                    <textarea
                        id={fieldId}
                        rows={3}
                        maxLength={maxLength}
                        value={value}
                        readOnly={locked}
                        onChange={onChange}
                        placeholder={placeholder}
                        className="w-full resize-none bg-transparent text-sm text-text placeholder:text-text-placeholder focus:outline-none"
                        {...props}
                    />
                    <div className="mt-1 flex justify-end">
                        <span className="text-xs text-text-placeholder">
                            {String(value ?? '').length}/{maxLength}
                        </span>
                    </div>
                </div>
            ) : (
                <input
                    id={fieldId}
                    type={type}
                    value={value}
                    readOnly={locked}
                    onChange={onChange}
                    placeholder={placeholder}
                    className={`h-11 rounded-control border border-border px-3.5 text-sm text-text placeholder:text-text-placeholder focus:border-primary focus:outline-none ${
                        locked ? 'cursor-not-allowed bg-surface-soft text-text-muted' : 'bg-surface'
                    }`}
                    {...props}
                />
            )}

            {error && <p className="text-xs font-medium text-berat-text">{error}</p>}
        </div>
    );
}

