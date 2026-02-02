interface SocialButtonProps {
  label: string;
  onClick?: () => void;
}

export function SocialButton({ label, onClick }: SocialButtonProps) {
  return (
    <button
      onClick={onClick}
      className="mx-auto flex items-center justify-center gap-2 
      rounded-md border border-[var(--border-soft)] 
      px-4 py-2 text-sm transition
      hover:border-[var(--gold)]"
    >
      <span className="text-base font-semibold">G</span>
      {label}
    </button>
  );
}
