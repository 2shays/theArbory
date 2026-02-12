import Image from 'next/image';

export const ArborlyLogo = () => (
  <Image
    src="/logo.png"
    alt="Arborly Logo"
    width={48}
    height={48}
    className="h-12 w-12"
  />
);
