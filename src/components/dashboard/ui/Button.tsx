import type { ButtonHTMLAttributes } from "react";

import { buttonClass, type Size, type Variant } from "./buttonStyles";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export default function Button({ variant = "secondary", size = "md", className = "", ...props }: Props) {
  return <button type="button" className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}
