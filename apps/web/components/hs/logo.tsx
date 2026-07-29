import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'flex size-8 items-center justify-center rounded-xl bg-sage text-primary-foreground',
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-[60%]" stroke="currentColor" strokeWidth="2">
        <path
          d="M12 20s-7-4.5-7-9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5c0 5-7 9.5-7 9.5Z"
          strokeLinejoin="round"
        />
        <path d="M8.5 12h2l1-2 1.5 3 1-1.5h1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}
