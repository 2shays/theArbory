import Image from 'next/image';

export const ArborlyLogo = () => (
  <Image
    src="/logo.png"
    alt="Arborly Logo"
    width={75}
    height={20}
    className="h-auto w-20"
  />
);
