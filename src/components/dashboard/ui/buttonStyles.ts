export type Variant = "primary" | "secondary";
export type Size = "md" | "sm";

const variants: Record<Variant, string> = {
  primary: "bg-green-600 text-white shadow-sm shadow-green-600/10 hover:bg-green-700 hover:shadow-md hover:shadow-green-600/20",
  secondary: "border border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50",
};

const sizes: Record<Size, string> = {
  md: "h-10 px-5 text-sm",
  sm: "h-8 px-3.5 text-xs",
};

// Matches the homepage buttons: pill shape, semibold, soft green shadow, subtle press.
export const buttonClass = (variant: Variant = "secondary", size: Size = "md") =>
  `inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:cursor-default disabled:opacity-50 disabled:active:scale-100 ${sizes[size]} ${variants[variant]}`;
