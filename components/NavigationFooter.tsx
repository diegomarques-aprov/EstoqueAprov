
'use client';

import { usePathname } from 'next/navigation';
import NavegacaoInferior from './NavegacaoInferior';

export default function NavigationFooter() {
  const pathname = usePathname();

  const ocultar =
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/inicio';

  if (ocultar) {
    return null;
  }

  return <NavegacaoInferior />;
}
