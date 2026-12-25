"use client";
import Image, { type ImageLoaderProps } from "next/image";

/**
 * The wiki only gives its pictures to a browser that says which page it is on.
 * Our server asking for them, as next/image does by default, gets a 403. So the
 * browser loads them itself, in the size it needs, which the wiki can make.
 */
const loader = ({ src, width }: ImageLoaderProps) =>
  src.startsWith("https://static.wikia.nocookie.net/")
    ? `${src.replace(/\/revision\/.*$/, "")}/revision/latest/scale-to-width-down/${width}`
    : src;

export default function WikiImage({
  src,
  alt,
  fit = "cover",
}: {
  src: string;
  alt: string;
  fit?: "cover" | "contain";
}) {
  return (
    <Image
      loader={loader}
      src={src}
      alt={alt}
      referrerPolicy="strict-origin-when-cross-origin"
      className={`mx-auto rounded-md h-[215px] w-[215px] ${
        fit === "cover" ? "object-cover object-top" : "object-scale-down object-center"
      }`}
      width={215}
      height={215}
    />
  );
}
