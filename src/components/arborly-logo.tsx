import Image from 'next/image';

export const ArborlyLogo = () => (
  <Image
    src="/logo.png"
    alt="Arborly Logo"
    width={40}
    height={40}
    className="h-10 w-10"
  />
);
