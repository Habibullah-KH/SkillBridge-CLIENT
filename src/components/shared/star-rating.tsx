"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingDisplayProps {
  rating: number;
  size?: "sm" | "md";
}

export function StarRatingDisplay({ rating, size = "sm" }: StarRatingDisplayProps) {
  const iconClass = size === "md" ? "size-5" : "size-4";

  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        return (
          <Star
            key={star}
            className={cn(
              iconClass,
              filled
                ? "fill-star text-star"
                : "fill-surface-container text-surface-container-high"
            )}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

interface StarRatingInputProps {
  value: number;
  onChange: (value: number) => void;
}

export function StarRatingInput({ value, onChange }: StarRatingInputProps) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            onClick={() => onChange(star)}
            className="p-0.5 rounded focus-visible:outline-2 focus-visible:outline-primary transition-transform hover:scale-110"
          >
            <Star
              className={cn(
                "size-7 transition-colors",
                active
                  ? "fill-star text-star"
                  : "fill-surface-container-low text-outline"
              )}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
}
