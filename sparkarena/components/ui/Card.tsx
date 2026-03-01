import { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  as?: "div" | "article" | "section";
}

export function Card({ as: Component = "div", className = "", children, ...props }: CardProps) {
  return (
    <Component
      className={`bg-white rounded-lg shadow-card p-6 ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
