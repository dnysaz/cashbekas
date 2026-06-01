import { ButtonHTMLAttributes } from 'react';

export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center justify-center rounded-xl border border-transparent bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-cyan-800 focus:bg-cyan-800 focus:outline-none focus:ring-2 focus:ring-cyan-600 focus:ring-offset-2 active:bg-cyan-900 disabled:opacity-50 w-full sm:w-auto ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
