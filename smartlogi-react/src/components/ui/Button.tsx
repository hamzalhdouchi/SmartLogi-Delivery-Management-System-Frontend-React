import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'gradient' | 'outline'
    size?: 'sm' | 'md' | 'lg'
    isLoading?: boolean
    glow?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', isLoading, glow, children, disabled, ...props }, ref) => {
        const variants = {
            primary: 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40',
            secondary: 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200',
            danger: 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-500/25',
            ghost: 'bg-transparent text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
            gradient: 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 shadow-lg shadow-purple-500/25',
            outline: 'bg-transparent border-2 border-blue-500 text-blue-600 hover:bg-blue-50 hover:border-blue-600',
        }

        const sizes = {
            sm: 'px-3.5 py-1.5 text-sm gap-1.5',
            md: 'px-5 py-2.5 text-sm gap-2',
            lg: 'px-7 py-3.5 text-base gap-2.5',
        }

        return (
            <button
                ref={ref}
                className={cn(
                    'inline-flex items-center justify-center rounded-xl font-semibold',
                    'transition-all duration-200 ease-out',
                    'focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2',
                    'disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none',
                    'active:scale-[0.98]',
                    variants[variant],
                    sizes[size],
                    glow && 'hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]',
                    className
                )}
                disabled={disabled || isLoading}
                {...props}
            >
                {isLoading && (
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                        />
                        <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                    </svg>
                )}
                {children}
            </button>
        )
    }
)

Button.displayName = 'Button'
export { Button }
