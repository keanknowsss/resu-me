import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-11 w-full min-w-0 rounded-[7px] border bg-white px-3 text-base outline-none hover:border-ink max-sm:h-12 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:border-moss focus-visible:outline-3 focus-visible:outline-focus",
        "aria-invalid:border-rust aria-invalid:bg-[#fdf3f1] aria-invalid:shadow-[0_0_0_1px_var(--color-rust)]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
