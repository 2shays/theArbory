import * as React from "react"

export const ArborlyLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-10 w-10 text-primary"
    {...props}
  >
    <path d="M12 22v-8" />
    <path d="M12 8a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
    <path d="m15 11-3-3-3 3" />
    <path d="M12 14v.01" />
  </svg>
)
