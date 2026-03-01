import { HTMLAttributes } from "react";

type StatusVariant = "DRAFT" | "PENDING_EDIT" | "PUBLISHED";

interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  status?: StatusVariant;
  label?: string;
}

const statusStyles: Record<StatusVariant, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  PENDING_EDIT: "bg-amber-100 text-amber-800",
  PUBLISHED: "bg-secondary/20 text-secondary",
};

export function Chip({ status, label, className = "", ...props }: ChipProps) {
  const displayLabel = label ?? (status === "DRAFT" ? "Borrador" : status === "PENDING_EDIT" ? "Pendiente de edición" : "Publicada");
  const style = status ? statusStyles[status] : "bg-gray-100 text-gray-700";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-medium ${style} ${className}`}
      {...props}
    >
      {displayLabel}
    </span>
  );
}
