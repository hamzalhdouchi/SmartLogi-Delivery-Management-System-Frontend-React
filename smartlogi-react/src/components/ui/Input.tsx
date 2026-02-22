import { type InputHTMLAttributes, forwardRef } from 'react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string
    error?: string
    icon?: React.ReactNode
    helperText?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, icon, helperText, id, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label
                        htmlFor={id}
                        className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                        {label}
                    </label>
                )}
                <div className="relative">
                    {icon && (
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                            {icon}
                        </div>
                    )}
                    <input
                        ref={ref}
                        id={id}
                        className={cn(
                            'w-full rounded-xl border bg-white/80 backdrop-blur-sm px-4 py-3',
                            'text-slate-900 placeholder:text-slate-400',
                            'transition-all duration-200 ease-out',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500',
                            'hover:border-slate-400',
                            icon ? 'pl-12' : '',
                            error
                                ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500'
                                : 'border-slate-200',
                            className
                        )}
                        {...props}
                    />
                </div>
                {helperText && !error && (
                    <p className="mt-1.5 text-sm text-slate-500">{helperText}</p>
                )}
                {error && (
                    <p className="mt-1.5 flex items-center gap-1 text-sm text-red-500">
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {error}
                    </p>
                )}
            </div>
        )
    }
)

Input.displayName = 'Input'
export { Input }
