import Image from "next/image";
import { Camera } from "lucide-react";
import { mediaUrl } from "@/lib/api";

interface SmartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
}

/**
 * Renders local JPG/PNG assets through next/image, and SVG or
 * backend-hosted uploads through a plain img tag.
 */
export function SmartImage({
  src,
  alt,
  className = "",
  fill = false,
  width = 800,
  height = 600,
  sizes,
  priority = false,
}: SmartImageProps) {
  const resolved = mediaUrl(src);

  if (!resolved) {
    return (
      <div
        className={`flex items-center justify-center bg-navy-50 text-navy-300 ${className}`}
        aria-label={alt}
        role="img"
      >
        <Camera className="h-9 w-9" strokeWidth={1.4} />
      </div>
    );
  }

  const isLocalAsset = resolved.startsWith("/") && !resolved.startsWith("/uploads");
  const isSvg = /\.svg(\?|$)/i.test(resolved);

  if (!isLocalAsset || isSvg) {
    const fillClasses = fill ? "absolute inset-0 h-full w-full" : "";
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={resolved}
        alt={alt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        className={`${fillClasses} ${className}`}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    );
  }

  if (fill) {
    return (
      <Image src={resolved} alt={alt} fill sizes={sizes} className={className} priority={priority} />
    );
  }

  return (
    <Image
      src={resolved}
      alt={alt}
      width={width}
      height={height}
      className={className}
      priority={priority}
    />
  );
}
