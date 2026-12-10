"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { scrollToTop } from "@/components/Nav";

// A link that always opens the next page at the very top. Next.js on its own scrolls to where the
// page's content starts (under the nav), so it would land a little way down.
export default function TopLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      scroll={false}
      onClick={(e) => {
        props.onClick?.(e);
        scrollToTop();
      }}
    />
  );
}
