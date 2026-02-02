import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {}

export function Button({ className = "", ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`w-full rounded-md bg-[var(--gold)] py-3 
      text-sm font-medium text-black transition 
      hover:opacity-90 active:scale-[0.98]
      ${className}`}
    />
  );
}
