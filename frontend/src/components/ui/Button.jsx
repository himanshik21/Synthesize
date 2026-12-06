import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";

const variants = {
  primary: "bg-ink text-white hover:bg-zinc-800",
  lime: "bg-lime text-ink hover:bg-lime-deep",
  soft: "bg-canvas text-ink hover:bg-zinc-200/70",
  white: "bg-white text-ink shadow-soft hover:bg-zinc-50",
  ghost: "text-zinc-600 hover:bg-zinc-200/60",
  danger: "text-red-600 hover:bg-red-50",
};
const sizes = { sm: "h-9 px-4 text-xs gap-1.5", md: "h-11 px-5 text-sm gap-2", lg: "h-14 px-7 text-[15px] gap-2.5", icon: "h-11 w-11", "icon-sm": "h-9 w-9" };

const Button = forwardRef(function Button({ variant = "soft", size = "md", loading, className, children, disabled, ...rest }, ref) {
  return (
    <button
      ref={ref} disabled={disabled || loading}
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-semibold transition active:scale-[.97] disabled:pointer-events-none disabled:opacity-40", variants[variant], sizes[size], className)}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
});
export default Button;
