export function PageLoader({ label = "Зареждане на сайта" }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-[50dvh] flex-col items-center justify-center gap-5">
      <span aria-hidden className="h-7 w-10 bg-[url('/signal.svg')] bg-contain bg-center bg-no-repeat" />
      <span className="cursor-blink text-xs tracking-widest text-muted-foreground uppercase">{label}</span>
    </div>
  )
}
