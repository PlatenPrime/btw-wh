import { Image } from "@/components/shared/media/image/Image";
import { cn } from "@/lib/utils";

export interface EntityLabelProps {
  imageUrl?: string | null;
  title?: string | null;
  fallbackLabel: string;
  imageSize?: "xs" | "sm" | "md";
  className?: string;
}

const imageSizeMap = {
  xs: { size: 24, gap: "gap-1" },
  sm: { size: 32, gap: "gap-1.5" },
  md: { size: 64, gap: "gap-1" },
} as const;

export function EntityLabel({
  imageUrl,
  title,
  fallbackLabel,
  imageSize = "md",
  className,
}: EntityLabelProps) {
  const displayText = title ?? fallbackLabel;
  const { size, gap } = imageSizeMap[imageSize];

  if (imageUrl) {
    return (
      <span
        className={cn("flex min-w-0 items-center truncate", gap, className)}
      >
        <Image
          src={imageUrl}
          alt=""
          className="shrink-0 rounded object-cover"
          height={size}
          width={size}
        />
        <span className="min-w-0 truncate">{displayText}</span>
      </span>
    );
  }

  return (
    <span className={cn("inline-block max-w-full min-w-0 truncate", className)}>
      {displayText}
    </span>
  );
}
