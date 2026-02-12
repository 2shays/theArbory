import * as React from "react"

export const ArborlyLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className="h-10 w-10 text-primary"
    {...props}
  >
    <path d="M11 22v-9h2v9z" />
    <path d="M12 2a8 8 0 0 0-8 8c0 2.08.79 3.98 2.08 5.43A5.99 5.99 0 0 0 3 20h18a5.99 5.99 0 0 0-3.08-4.57C19.21 13.98 20 12.08 20 10a8 8 0 0 0-8-8zm4.95 4.95a.75.75 0 1 1-1.06 1.06 4.5 4.5 0 0 0-6.36 0 .75.75 0 1 1-1.06-1.06 6 6 0 0 1 8.48 0zm-2.12 2.12a.75.75 0 0 1-1.06 1.06 1.5 1.5 0 0 0-2.12 0 .75.75 0 1 1-1.06-1.06 3 3 0 0 1 4.24 0z" />
  </svg>
)
