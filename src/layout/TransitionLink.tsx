import React, { type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

// Define strict prop types extending native anchor tag attributes
interface TransitionLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
  children: React.ReactNode;
  className?: string;
}

const TransitionLink: React.FC<TransitionLinkProps> = ({ to, children, className, ...props }) => {
  const navigate = useNavigate();

  const handleNavigation = (e: FormEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    // 1. Trigger the global green bars animation
    const event = new CustomEvent("trigger-page-transition");
    window.dispatchEvent(event);

    // 2. Wait for the green bars to lock into place completely over the viewport
    setTimeout(() => {
      navigate(to);
      
      // 3. Reset scroll position to top right as the new page mounts
      window.scrollTo(0, 0);
    }, 400); // 400ms matches your slide-down duration beautifully
  };

  return (
    <a 
      href={to} 
      onClick={handleNavigation} 
      className={className}
      {...props} // Spreads out any extra arguments safely
    >
      {children}
    </a>
  );
};

export default TransitionLink;