import { InputHTMLAttributes } from 'react';

export default function Checkbox({
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded-lg border-gray-300 text-cyan-700 focus:ring-cyan-600 focus:ring-offset-0 ' +
                className
            }
        />
    );
}
