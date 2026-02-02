import { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      {...props}
      className={`w-full rounded-md bg-[var(--bg-surface)] px-4 py-3 text-sm 
      text-[var(--text-primary)] placeholder-[var(--text-muted)] 
      outline-none focus:ring-2 focus:ring-[var(--gold)]
      ${className}`}
    />
  );
}
