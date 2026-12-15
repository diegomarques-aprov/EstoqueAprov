
'use client';

import {
  useEffect,
  useState,
  type CSSProperties,
} from 'react';

type UsuarioConferencia = {
  id: string;
  nome: string;
  postoGraduacao?: string | null;
  funcao?: string | null;
};

type Conferencia = {
  id: string;
  data: string;
  observacao?: string | null;
  criadoEm: string;
  usuario: UsuarioConferencia;
};

const estiloTexto: CSSProperties = {
  fontSize: '15px',
  lineHeight: 1.5,
  margin: '5px 0',
  overflowWrap: 'anywhere',
};

const estiloBotao: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 'auto',
  minWidth: 0,
  maxWidth: '100%',
  minHeight: '44px',
  padding: '8px 12px',
  marginTop: '10px',
  borderRadius: '8px',
  border: '1px solid #355143',
  background: '#183d2a',
  color: '#eef7f1',
  fontSize: '14px',
  fontWeight: 600,
  lineHeight: 1.4,
  cursor: 'pointer',
  touchAction: 'manipulation',
};

export default function ConferenciaFLVClient() {
  const [carregando, setCarregando] =
    useState(true);

  const [salvando, setSalvando] =
    useState(false);

  const [conferencia, setConferencia] =
    useState<Conferencia | null>(null);

  const [observacao, setObservacao] =
    useState('');

  const [mensagem, setMensagem] =
    useState('');

  const [erro, setErro] =
    useState('');

  /* CONSULTAR CONFERÊNCIA */

  async function carregar() {
    setCarregando(true);
    setErro('');

    try {
      const resposta = await fetch(
        '/api/flv/conferencia',
        {
          cache: 'no-store',
        }
      );

      const dados =
        await resposta.json();

      if (!resposta.ok) {
        setErro(
          dados.error ||
            'Não foi possível consultar a conferência FLV.'
        );

        return;
      }

      setConferencia(
        dados.conferencia || null
      );
    } catch {
      setErro(
        'Não foi possível consultar a conferência FLV.'
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  /* OCULTAR MENSAGEM DE SUCESSO */

  useEffect(() => {
    if (!mensagem) {
      return;
    }

    const temporizador = setTimeout(
      () => {
        setMensagem('');
      },
      4000
    );

    return () => {
      clearTimeout(temporizador);
    };
  }, [mensagem]);

  /* REGISTRAR CONFERÊNCIA */

  async function confirmar() {
    if (salvando || conferencia || carregando) {
      return;
    }

    setSalvando(true);
    setErro('');
    setMensagem('');

    try {
      const resposta = await fetch(
        '/api/flv/conferencia',
        {
          method: 'POST',

          headers: {
            'content-type':
              'application/json',
          },

          body: JSON.stringify({
            observacao:
              observacao.trim() || null,
          }),
        }
      );

      const dados =
        await resposta.json();

      if (!resposta.ok) {
        setErro(
          dados.error ||
            'Não foi possível registrar a conferência FLV.'
        );

        return;
      }

      setConferencia(
        dados.conferencia
      );

      setObservacao('');

      setMensagem(
        dados.mensagem ||
          'Conferência FLV registrada com sucesso.'
      );
    } catch {
      setErro(
        'Não foi possível registrar a conferência FLV.'
      );
    } finally {
      setSalvando(false);
    }
  }

  /* CARREGAMENTO */

  if (carregando) {
    return (
      <div
        role="status"
        style={{
          padding: '4px 0',
          fontSize: '15px',
          color: '#b9c9bf',
          lineHeight: 1.5,
        }}
      >
        Consultando conferência de hoje...
      </div>
    );
  }

  /* ERRO NA CONSULTA INICIAL */

  if (erro && !conferencia && !salvando) {
    return (
      <div
        style={{
          padding: '4px 0',
        }}
      >
        <p
          role="alert"
          style={{
            ...estiloTexto,
            color: '#fca5a5',
          }}
        >
          {erro}
        </p>

        <button
          type="button"
          onClick={carregar}
          style={estiloBotao}
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  /* CONFERÊNCIA REALIZADA */

  if (conferencia) {
    const identificacao = [
      conferencia.usuario.postoGraduacao,
      conferencia.usuario.nome,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        style={{
          padding: '2px 0',
          fontSize: '15px',
          lineHeight: 1.5,
        }}
      >
        <strong
          style={{
            display: 'block',
            fontSize: '17px',
            color: '#83d5a4',
            lineHeight: 1.4,
            marginBottom: '8px',
          }}
        >
          ✓ Conferência realizada hoje
        </strong>

        {/* RESPONSÁVEL */}

        <p style={estiloTexto}>
          <strong>
            Conferido por:
          </strong>{' '}

          {identificacao}
        </p>

        {/* FUNÇÃO */}

        {conferencia.usuario.funcao && (
          <p style={estiloTexto}>
            <strong>
              Função:
            </strong>{' '}

            {conferencia.usuario.funcao}
          </p>
        )}

        {/* OBSERVAÇÃO */}

        {conferencia.observacao && (
          <div
            style={{
              borderTop:
                '1px solid #284334',
              paddingTop: '8px',
              marginTop: '9px',
            }}
          >
            <strong
              style={{
                fontSize: '15px',
              }}
            >
              Observação:
            </strong>

            <p
              style={{
                ...estiloTexto,
                whiteSpace: 'pre-wrap',
                marginTop: '4px',
                marginBottom: 0,
              }}
            >
              {conferencia.observacao}
            </p>
          </div>
        )}

        {/* SUCESSO TEMPORÁRIO */}

        {mensagem && (
          <p
            role="status"
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: '#83d5a4',
              lineHeight: 1.4,
              margin: '9px 0 0',
            }}
          >
            ✓ {mensagem}
          </p>
        )}
      </div>
    );
  }

  /* CONFERÊNCIA PENDENTE */

  return (
    <div
      style={{
        padding: '2px 0',
        fontSize: '15px',
        lineHeight: 1.5,
      }}
    >
      <strong
        style={{
          display: 'block',
          fontSize: '17px',
          color: '#fbbf24',
          lineHeight: 1.4,
          marginBottom: '8px',
        }}
      >
        ⚠ Conferência pendente
      </strong>

      <p style={estiloTexto}>
        <strong>
          Câmara de Resfriamento:
        </strong>{' '}

        Verifique a quantidade,
        conservação e qualidade
        das frutas, legumes e verduras.
      </p>

      <p
        style={{
          ...estiloTexto,
          color: '#e5d5a5',
          marginTop: '8px',
        }}
      >
        <strong>
          Prioridade de consumo:
        </strong>{' '}

        Registre os gêneros que
        precisam ser consumidos
        prioritariamente.
      </p>

      {/* CAMPO DE OBSERVAÇÃO */}

      <label
        htmlFor="observacao-flv"
        style={{
          display: 'block',
          fontSize: '15px',
          fontWeight: 600,
          marginTop: '12px',
          marginBottom: '5px',
        }}
      >
        Observação{' '}

        <span
          style={{
            fontSize: '14px',
            fontWeight: 400,
            color: '#b9c9bf',
          }}
        >
          (opcional)
        </span>
      </label>

      <textarea
        id="observacao-flv"
        value={observacao}
        maxLength={500}
        rows={3}
        disabled={salvando}
        onChange={(event) =>
          setObservacao(
            event.target.value
          )
        }
        placeholder="Ex.: priorizar consumo dos tomates maduros."
        style={{
          display: 'block',
          width: '100%',
          minHeight: '76px',
          boxSizing: 'border-box',
          padding: '9px 10px',
          margin: 0,
          borderRadius: '8px',
          border: '1px solid #315846',
          background: '#071a12',
          color: '#f8fafc',
          fontSize: '16px',
          lineHeight: 1.45,
          resize: 'vertical',
        }}
      />

      <div
        style={{
          textAlign: 'right',
          fontSize: '12px',
          color: '#b9c9bf',
          marginTop: '4px',
        }}
      >
        {observacao.length}/500
      </div>

      {/* MENSAGEM DE ERRO */}

      {erro && (
        <p
          role="alert"
          style={{
            fontSize: '14px',
            color: '#fca5a5',
            lineHeight: 1.45,
            margin: '8px 0 0',
          }}
        >
          {erro}
        </p>
      )}

      {/* BOTÃO COMPACTO */}

      <button
        type="button"
        disabled={salvando}
        onClick={confirmar}
        style={{
          ...estiloBotao,
          opacity: salvando ? 0.65 : 1,
          cursor: salvando
            ? 'not-allowed'
            : 'pointer',
        }}
      >
        {salvando
          ? 'Registrando...'
          : '✓ Confirmar conferência FLV'}
      </button>
    </div>
  );
}
