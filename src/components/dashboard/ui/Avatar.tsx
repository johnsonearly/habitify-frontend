interface Props {
  initials: string;
  size?: "sm" | "md" | "lg";
  /** The signed-in user gets the solid brand colour so "you" is easy to spot. */
  highlight?: boolean;
  src?: string;
  alt?: string;
}

const sizes = { sm: "h-9 w-9 text-xs", md: "h-11 w-11 text-sm", lg: "h-16 w-16 text-xl" };

export default function Avatar({ initials, size = "sm", highlight = false, src, alt = "" }: Props) {
  if (src) {
    return <img src={src} alt={alt} className={`${sizes[size]} shrink-0 rounded-full object-cover`} />;
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-full font-semibold ${
        highlight ? "bg-green-600 text-white" : "bg-green-100 text-green-700"
      }`}
    >
      {initials}
    </div>
  );
}
