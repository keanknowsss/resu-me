import { cva } from "class-variance-authority"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[7px] border border-transparent text-[15px] leading-none font-semibold cursor-pointer transition-colors disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-3.5 shrink-0 [&_svg]:shrink-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-moss",
  {
    variants: {
      variant: {
        // Adds something: the main step of a Form.
        default: "bg-moss text-white hover:bg-bottle disabled:bg-[#dfe6df] disabled:text-[#4f6057]",
        // On the green frame.
        bar: "border-[#5f8a78] text-white hover:border-[#a8c9b8] hover:bg-lift focus-visible:outline-white disabled:border-seam disabled:text-[#a3c0b2]",
        export: "bg-leaf text-deep hover:bg-[#d3f0ce] focus-visible:outline-white disabled:bg-seam disabled:text-[#d5e8db]",
        secondary: "border-moss bg-white text-moss hover:bg-mist",
        destructive: "bg-rust text-white hover:bg-ember",
        remove: "text-sm text-rust hover:bg-[#f8e4e0]",
        link: "text-sm text-rust underline underline-offset-3 hover:text-ember",
        ghost: "text-[#3d5a4a] hover:bg-rust hover:text-white",
        tool: "text-sm text-ink hover:bg-mist aria-pressed:bg-moss aria-pressed:text-white",
      },
      size: {
        default: "h-10 px-3.5 max-lg:h-11",
        sm: "h-8 gap-1.5 px-2.5 max-lg:h-11",
        lg: "h-11 px-4",
        icon: "size-[26px]",
      },
    },
    // Each sets its own box, whatever the size.
    compoundVariants: [
      { variant: "link", class: "h-5 px-0 max-lg:-my-3 max-lg:h-11 max-lg:pl-5" },
      { variant: "remove", class: "h-9 px-2.5" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export { buttonVariants }
