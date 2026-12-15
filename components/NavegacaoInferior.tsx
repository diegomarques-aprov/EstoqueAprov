
import Link from 'next/link';

type Props = {
  voltarHref?: string;
  voltarTexto?: string;
};

const estiloBotao = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 'auto',
  minWidth: 0,
  minHeight: '34px',
  padding: '6px 10px',
  borderRadius: '7px',
  background: '#49382b',
  border: '1px solid #70543c',
  color: '#f4e8dc',
  fontSize: '12px',
  fontWeight: 600,
  lineHeight: 1.3,
  textDecoration: 'none',
};

export default function NavegacaoInferior({
  voltarHref,
  voltarTexto = 'Voltar',
}: Props) {
  return (
    <nav
      aria-label="Navegação inferior"
      style={{
        marginTop: '18px',
        paddingTop: '12px',
        paddingBottom: '8px',
        borderTop: '1px solid #284334',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-start',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '7px',
        }}
      >
        {voltarHref && (
          <Link
            href={voltarHref}
            style={estiloBotao}
          >
            ← {voltarTexto}
          </Link>
        )}

        <Link
          href="/inicio"
          style={estiloBotao}
        >
          ← Início
        </Link>
      </div>
    </nav>
  );
}
