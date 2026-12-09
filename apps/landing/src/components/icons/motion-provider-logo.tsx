import type { SVGProps } from "react";

export default function MotionProviderLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
      {...props}
    >
      <path d="M24 2 47 42H1Z M24 9 41 38.5H7Z M24 16 35 35H13Z" />
      <path opacity=".6" d="M24 5.5 44 40.25H4Z M24 12.5 38 36.75H10Z" />
    </svg>
  );
}
