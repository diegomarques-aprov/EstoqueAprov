'use client';

import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from 'react';

type Unidade = {
  id: string;
  nome: string;
  sigla: string;
};

type Grupo = {
  id: string;
  nome: string;
};

type Categoria = {
  id: string;
  nome: string;
  grupo: Grupo | null;
};

type Genero = {
  id: string;
  nome: string;
  classe: 'QS' | 'QR';
  situacao: string;
  unidade: Unidade;
  categoria: Categoria | null;
};

type Estoque = {
  id: string;
  quantidade: number;
  genero: Genero;
};

type AlertaQuantidade = {
  id: string;
  nome: string;
  classe: 'QS' | 'QR';
  situacao: string;
  unidade: string;
  quantidade: number;
  estoqueMinimo: number | null;
  grupo: string;
  categoria: string;
};

type AlertaValidade = {
  id: string;
  generoId: string;
  nome: string;
  classe: 'QS' | 'QR';
  situacao: string;
  unidade: string;
  lote: string;
  validade: string;
  quantidade: number;
  diasRestantes: number;
  locais: string[];
};

type TipoAlerta =
  | 'prestesAcabar'
  | 'zerados'
  | 'aVencer'
  | 'vencidos';

type Alertas = {
  resumo: {
    prestesAcabar: number;
    zerados: number;
    aVencer: number;
    vencidos: number;
  };

  prestesAcabar: AlertaQuantidade[];
  zerados: AlertaQuantidade[];
  aVencer: AlertaValidade[];
  vencidos: AlertaValidade[];
  todasValidades: AlertaValidade[];
};

type Agrupamento = {
  id: string;
  nome: string;
  itens: Estoque[];
};

type FiltroValidade =
  | 'todos'
  | 'vencidos'
  | 'aVencer'
  | 'validos';

const alertasVazios: Alertas = {
  resumo: {
    prestesAcabar: 0,
    zerados: 0,
    aVencer: 0,
    vencidos: 0,
  },

  prestesAcabar: [],
  zerados: [],
  aVencer: [],
  vencidos: [],
  todasValidades: [],
};

const opcoesAlertas: {
  id: TipoAlerta;
  nome: string;
  cor: string;
  icone: string;
}[] = [
  {
    id: 'prestesAcabar',
    nome: 'Prestes a acabar',
    cor: '#eab308',
    icone: '⚠',
  },
  {
    id: 'zerados',
    nome: 'Estoque zerado',
    cor: '#f87171',
    icone: '○',
  },
  {
    id: 'aVencer',
    nome: 'Gêneros a vencer',
    cor: '#fb923c',
    icone: '⌛',
  },
  {
    id: 'vencidos',
    nome: 'Gêneros vencidos',
    cor: '#ef4444',
    icone: '!',
  },
];

const estiloLinha: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '8px',
  minWidth: 0,
};

const estiloBotao: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '5px',
  width: 'auto',
  minWidth: 0,
  minHeight: '44px',
  padding: '6px 10px',
  margin: 0,
  borderRadius: '7px',
  fontSize: '14px',
  fontWeight: 600,
  lineHeight: 1.3,
  cursor: 'pointer',
  flexShrink: 0,
  touchAction: 'manipulation',
  boxSizing: 'border-box',
};

const estiloBotaoNeutro: CSSProperties = {
  ...estiloBotao,
  background: '#14271b',
  border: '1px solid #355143',
  color: '#d4e2d9',
};

const estiloPainel: CSSProperties = {
  background: '#0c1811',
  border: '1px solid #284334',
  borderRadius: '10px',
  padding: '10px',
  marginBottom: '10px',
  boxSizing: 'border-box',
  minWidth: 0,
};

const estiloInformacao: CSSProperties = {
  fontSize: '14px',
  color: '#b9c9bf',
  lineHeight: 1.4,
  margin: '3px 0 0',
  overflowWrap: 'anywhere',
};

const estiloBusca: CSSProperties = {
  flex: 1,
  width: '100%',
  minWidth: 0,
  minHeight: '44px',
  margin: 0,
  padding: '8px 10px',
  fontSize: '16px',
  boxSizing: 'border-box',
};

function formatarQuantidade(valor: number) {
  return Number(valor).toLocaleString(
    'pt-BR',
    {
      maximumFractionDigits: 3,
    }
  );
}

function formatarData(valor: string) {
  const partes = valor
    .slice(0, 10)
    .split('-');

  if (partes.length !== 3) {
    return valor;
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function textoValidade(dias: number) {
  if (dias === 0) {
    return 'Vence hoje';
  }

  if (dias === 1) {
    return 'Vence amanhã';
  }

  if (dias > 1) {
    return `Vence em ${dias} dias`;
  }

  if (dias === -1) {
    return 'Vencido há 1 dia';
  }

  return `Vencido há ${Math.abs(dias)} dias`;
}

function corValidade(dias: number) {
  if (dias < 0) {
    return '#f87171';
  }

  if (dias <= 30) {
    return '#eab308';
  }

  return '#83d5a4';
}

function somarPorUnidade(itens: Estoque[]) {
  const mapa = new Map<string, number>();

  for (const item of itens) {
    const sigla =
      item.genero.unidade.sigla;

    mapa.set(
      sigla,
      (mapa.get(sigla) || 0) +
        Number(item.quantidade)
    );
  }

  return Array.from(mapa.entries())
    .sort((a, b) =>
      a[0].localeCompare(b[0], 'pt-BR')
    )
    .map(
      ([sigla, quantidade]) =>
        `${formatarQuantidade(
          quantidade
        )} ${sigla}`
    )
    .join(' · ');
}

function ordenarAgrupamentos(
  itens: Agrupamento[]
) {
  return itens.sort((a, b) => {
    const aSem =
      a.id.startsWith('sem-');

    const bSem =
      b.id.startsWith('sem-');

    if (aSem && !bSem) return 1;
    if (bSem && !aSem) return -1;

    return a.nome.localeCompare(
      b.nome,
      'pt-BR'
    );
  });
}

function normalizar(valor: string) {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function categoriasDoGrupo(
  itens: Estoque[]
) {
  const mapa = new Map<
    string,
    Agrupamento
  >();

  for (const item of itens) {
    const categoria =
      item.genero.categoria;

    const id =
      categoria?.id ||
      'sem-categoria';

    const nome =
      categoria?.nome ||
      'Sem categoria definida';

    const atual = mapa.get(id);

    if (atual) {
      atual.itens.push(item);
    } else {
      mapa.set(id, {
        id,
        nome,
        itens: [item],
      });
    }
  }

  return ordenarAgrupamentos(
    Array.from(mapa.values())
  );
}

export default function EstoqueClient() {
  const [classe, setClasse] =
    useState<'QS' | 'QR'>('QS');

  const [registros, setRegistros] =
    useState<Estoque[]>([]);

  const [alertas, setAlertas] =
    useState<Alertas>(alertasVazios);

  const [alertaAberto, setAlertaAberto] =
    useState<TipoAlerta | null>(null);

  const [validadesAbertas, setValidadesAbertas] =
    useState(false);

  const [buscaValidade, setBuscaValidade] =
    useState('');

  const [filtroValidade, setFiltroValidade] =
    useState<FiltroValidade>('todos');

  const [gruposAbertos, setGruposAbertos] =
    useState<string[]>([]);

  const [
    categoriasAbertas,
    setCategoriasAbertas,
  ] = useState<string[]>([]);

  const [busca, setBusca] =
    useState('');

  const [carregando, setCarregando] =
    useState(true);

  const [erro, setErro] =
    useState('');

  const [erroAlertas, setErroAlertas] =
    useState('');

  const [atualizacao, setAtualizacao] =
    useState(0);

  /* CONSULTAR ESTOQUE E ALERTAS */

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setCarregando(true);
      setErro('');
      setErroAlertas('');

      const resultados =
        await Promise.allSettled([
          (async () => {
            const resposta = await fetch(
              `/api/estoque?classe=${classe}&consultaCompleta=true`,
              {
                cache: 'no-store',
              }
            );

            const dados =
              await resposta.json();

            if (!resposta.ok) {
              throw new Error(
                dados?.error ||
                  'Não foi possível consultar o estoque.'
              );
            }

            if (!Array.isArray(dados)) {
              throw new Error(
                'Resposta de estoque inválida.'
              );
            }

            return dados as Estoque[];
          })(),

          (async () => {
            const resposta = await fetch(
              `/api/alertas-estoque?classe=${classe}`,
              {
                cache: 'no-store',
              }
            );

            const dados =
              await resposta.json();

            if (!resposta.ok) {
              throw new Error(
                dados?.error ||
                  'Não foi possível consultar os alertas.'
              );
            }

            if (
              !dados?.resumo ||
              !Array.isArray(dados.prestesAcabar) ||
              !Array.isArray(dados.zerados) ||
              !Array.isArray(dados.aVencer) ||
              !Array.isArray(dados.vencidos) ||
              !Array.isArray(dados.todasValidades)
            ) {
              throw new Error(
                'Resposta de alertas ou validades inválida. Verifique a atualização da API.'
              );
            }

            return dados as Alertas;
          })(),
        ]);

      if (!ativo) return;

      const estoqueResultado =
        resultados[0];

      const alertasResultado =
        resultados[1];

      if (
        estoqueResultado.status ===
        'fulfilled'
      ) {
        setRegistros(
          estoqueResultado.value
        );
      } else {
        setRegistros([]);

        setErro(
          estoqueResultado.reason
            instanceof Error
            ? estoqueResultado.reason.message
            : 'Erro ao consultar estoque.'
        );
      }

      if (
        alertasResultado.status ===
        'fulfilled'
      ) {
        setAlertas(
          alertasResultado.value
        );
      } else {
        setAlertas(alertasVazios);

        setErroAlertas(
          alertasResultado.reason
            instanceof Error
            ? alertasResultado.reason.message
            : 'Erro ao consultar alertas.'
        );
      }

      setCarregando(false);
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, [classe, atualizacao]);

  /* ALTERAR CLASSE */

  function alterarClasse(
    novaClasse: 'QS' | 'QR'
  ) {
    if (novaClasse === classe) {
      return;
    }

    setCarregando(true);
    setClasse(novaClasse);
    setRegistros([]);
    setAlertas(alertasVazios);
    setAlertaAberto(null);
    setGruposAbertos([]);
    setCategoriasAbertas([]);
    setBusca('');
    setBuscaValidade('');
    setFiltroValidade('todos');
  }

  /* ABRIR E FECHAR RELAÇÕES */

  function alternarAlerta(
    tipo: TipoAlerta
  ) {
    setValidadesAbertas(false);

    setAlertaAberto((atual) =>
      atual === tipo ? null : tipo
    );
  }

  function alternarValidades() {
    setAlertaAberto(null);

    setValidadesAbertas(
      (atual) => !atual
    );
  }

  function alternarGrupo(id: string) {
    setGruposAbertos((atuais) =>
      atuais.includes(id)
        ? atuais.filter(
            (item) => item !== id
          )
        : [...atuais, id]
    );
  }

  function alternarCategoria(
    id: string
  ) {
    setCategoriasAbertas((atuais) =>
      atuais.includes(id)
        ? atuais.filter(
            (item) => item !== id
          )
        : [...atuais, id]
    );
  }

  /* CONSOLIDAR ESTOQUE POR GÊNERO */

  const estoqueConsolidado =
    useMemo(() => {
      const mapa = new Map<
        string,
        Estoque
      >();

      for (const item of registros) {
        const atual = mapa.get(
          item.genero.id
        );

        if (atual) {
          atual.quantidade += Number(
            item.quantidade
          );
        } else {
          mapa.set(item.genero.id, {
            ...item,
            quantidade: Number(
              item.quantidade
            ),
          });
        }
      }

      return Array.from(
        mapa.values()
      ).sort((a, b) =>
        a.genero.nome.localeCompare(
          b.genero.nome,
          'pt-BR'
        )
      );
    }, [registros]);

  /* BUSCA RÁPIDA DO ESTOQUE */

  const estoqueFiltrado =
    useMemo(() => {
      const termo = normalizar(busca);

      if (!termo) {
        return estoqueConsolidado;
      }

      return estoqueConsolidado.filter(
        (item) =>
          normalizar(
            item.genero.nome
          ).includes(termo)
      );
    }, [estoqueConsolidado, busca]);

  /* CONSULTA COMPLETA DE VALIDADES */

  const validadesFiltradas =
    useMemo(() => {
      const termo =
        normalizar(buscaValidade);

      return alertas.todasValidades
        .filter((item) => {
          if (
            termo &&
            !normalizar(
              item.nome
            ).includes(termo) &&
            !normalizar(
              item.lote || ''
            ).includes(termo)
          ) {
            return false;
          }

          if (
            filtroValidade ===
            'vencidos'
          ) {
            return (
              item.diasRestantes < 0
            );
          }

          if (
            filtroValidade ===
            'aVencer'
          ) {
            return (
              item.diasRestantes >= 0 &&
              item.diasRestantes <= 30
            );
          }

          if (
            filtroValidade ===
            'validos'
          ) {
            return (
              item.diasRestantes > 30
            );
          }

          return true;
        })
        .sort((a, b) => {
          const diferenca =
            a.diasRestantes -
            b.diasRestantes;

          if (diferenca !== 0) {
            return diferenca;
          }

          return a.nome.localeCompare(
            b.nome,
            'pt-BR'
          );
        });
    }, [
      alertas.todasValidades,
      buscaValidade,
      filtroValidade,
    ]);

  /* ORGANIZAR POR GRUPOS */

  const grupos = useMemo(() => {
    const mapa = new Map<
      string,
      Agrupamento
    >();

    for (const item of estoqueFiltrado) {
      const grupo =
        item.genero.categoria?.grupo;

      const id =
        grupo?.id || 'sem-grupo';

      const nome =
        grupo?.nome ||
        'Sem grupo definido';

      const atual = mapa.get(id);

      if (atual) {
        atual.itens.push(item);
      } else {
        mapa.set(id, {
          id,
          nome,
          itens: [item],
        });
      }
    }

    return ordenarAgrupamentos(
      Array.from(mapa.values())
    );
  }, [estoqueFiltrado]);

  function expandirTudo() {
    setGruposAbertos(
      grupos.map((grupo) => grupo.id)
    );

    setCategoriasAbertas(
      grupos.flatMap((grupo) =>
        categoriasDoGrupo(
          grupo.itens
        ).map(
          (categoria) =>
            `${grupo.id}:${categoria.id}`
        )
      )
    );
  }

  function recolherTudo() {
    setGruposAbertos([]);
    setCategoriasAbertas([]);
  }

  /* RENDERIZAR ALERTAS */

  function renderizarAlertas(
    tipo: TipoAlerta,
    cor: string
  ) {
    const lista = alertas[tipo];

    if (lista.length === 0) {
      return (
        <p
          style={{
            ...estiloInformacao,
            padding: '8px 0',
          }}
        >
          Nenhum gênero nesta situação.
        </p>
      );
    }

    return (
      <div
        style={{
          marginTop: '9px',
          borderTop: '1px solid #284334',
        }}
      >
        {lista.map((item, indice) => (
          <article
            key={item.id}
            style={{
              padding: '8px 0',

              borderBottom:
                indice < lista.length - 1
                  ? '1px solid #23392c'
                  : 'none',
            }}
          >
            <div style={estiloLinha}>
              <strong
                style={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: '16px',
                  lineHeight: 1.4,
                  overflowWrap: 'anywhere',
                }}
              >
                {item.nome}
              </strong>

              <strong
                style={{
                  fontSize: '16px',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  color: cor,
                }}
              >
                {formatarQuantidade(
                  item.quantidade
                )}{' '}
                {item.unidade}
              </strong>
            </div>

            {'estoqueMinimo' in item &&
              item.estoqueMinimo !== null && (
                <p style={estiloInformacao}>
                  Estoque mínimo:{' '}
                  {formatarQuantidade(
                    item.estoqueMinimo
                  )}{' '}
                  {item.unidade}
                </p>
              )}

            {'validade' in item && (
              <>
                <p style={estiloInformacao}>
                  Lote: {item.lote}
                </p>

                <p style={estiloInformacao}>
                  Validade:{' '}
                  {formatarData(
                    item.validade
                  )}
                </p>

                <p
                  style={{
                    ...estiloInformacao,
                    color: cor,
                    fontWeight: 600,
                  }}
                >
                  {textoValidade(
                    item.diasRestantes
                  )}
                </p>

                {item.locais.length > 0 && (
                  <p style={estiloInformacao}>
                    Local:{' '}
                    {item.locais.join(' · ')}
                  </p>
                )}
              </>
            )}

            {item.situacao === 'INATIVO' && (
              <p style={estiloInformacao}>
                Gênero inativo
              </p>
            )}
          </article>
        ))}
      </div>
    );
  }

  /* TELA PRINCIPAL */

  return (
    <div
      className="estoque-compacto"
      style={{
        fontSize: '15px',
        lineHeight: 1.45,
        minWidth: 0,
      }}
    >
      {/* SELETOR QS / QR */}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '7px',
          marginBottom: '12px',
        }}
      >
        {(['QS', 'QR'] as const).map(
          (opcao) => (
            <button
              key={opcao}
              type="button"
              aria-pressed={
                classe === opcao
              }
              onClick={() =>
                alterarClasse(opcao)
              }
              style={{
                ...estiloBotao,
                minWidth: '62px',
                fontSize: '16px',
                fontWeight: 700,

                background:
                  classe === opcao
                    ? '#2b8a57'
                    : '#0c1811',

                border:
                  classe === opcao
                    ? '1px solid #2b8a57'
                    : '1px solid #355143',

                color: '#eef7f1',
              }}
            >
              {opcao}
            </button>
          )
        )}

        <button
          type="button"
          disabled={carregando}
          onClick={() =>
            setAtualizacao(
              (atual) => atual + 1
            )
          }
          style={{
            ...estiloBotaoNeutro,
            opacity: carregando ? 0.6 : 1,
          }}
        >
          ↻ Atualizar
        </button>
      </div>

      {/* CARREGAMENTO */}

      {carregando && (
        <p
          role="status"
          style={{
            ...estiloInformacao,
            padding: '8px 0',
            fontSize: '15px',
          }}
        >
          Consultando estoque...
        </p>
      )}

      {!carregando && (
        <>
          {/* ALERTAS DO ESTOQUE */}

          <h2 className="ec-titulo-secao">
            Alertas do estoque — {classe}
          </h2>

          {erroAlertas ? (
            <div
              role="alert"
              className="error"
            >
              {erroAlertas}
            </div>
          ) : (
            <>
              <div
                style={{
                  marginBottom: '10px',
                }}
              >
                {opcoesAlertas.map(
                  (opcao) => {
                    const aberto =
                      alertaAberto ===
                      opcao.id;

                    const quantidade =
                      alertas.resumo[
                        opcao.id
                      ];

                    const corAtiva =
                      quantidade === 0
                        ? '#a9b9af'
                        : opcao.cor;

                    return (
                      <section
                        key={opcao.id}
                        style={{
                          ...estiloPainel,
                          borderColor:
                            `${corAtiva}55`,
                          background:
                            `${corAtiva}06`,
                          marginBottom: '7px',
                        }}
                      >
                        <div
                          className="ec-alerta-cabecalho"
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              flex: 1,
                              minWidth: 0,
                            }}
                          >
                            <span
                              aria-hidden="true"
                              style={{
                                color: corAtiva,
                                fontSize: '17px',
                                flexShrink: 0,
                              }}
                            >
                              {opcao.icone}
                            </span>

                            <strong
                              style={{
                                fontSize: '16px',
                                lineHeight: 1.35,
                                overflowWrap: 'anywhere',
                              }}
                            >
                              {opcao.nome}
                            </strong>
                          </div>

                          <strong
                            style={{
                              fontSize: '20px',
                              color: corAtiva,
                              flexShrink: 0,
                              fontVariantNumeric:
                                'tabular-nums',
                            }}
                          >
                            {quantidade}
                          </strong>

                          <button
                            type="button"
                            aria-expanded={aberto}
                            aria-controls={
                              `alerta-${opcao.id}`
                            }
                            aria-label={
                              `${aberto ? 'Fechar' : 'Ver'} ${opcao.nome}`
                            }
                            onClick={() =>
                              alternarAlerta(
                                opcao.id
                              )
                            }
                            style={{
                              ...estiloBotao,
                              color: corAtiva,
                              border:
                                `1px solid ${corAtiva}88`,
                              background:
                                aberto
                                  ? `${corAtiva}18`
                                  : 'transparent',
                            }}
                          >
                            {aberto
                              ? 'Fechar ▴'
                              : 'Ver ▾'}
                          </button>
                        </div>

                        <div
                          id={`alerta-${opcao.id}`}
                          hidden={!aberto}
                        >
                          {aberto &&
                            renderizarAlertas(
                              opcao.id,
                              opcao.cor
                            )}
                        </div>
                      </section>
                    );
                  }
                )}
              </div>

              {/* CONSULTA DE TODAS AS VALIDADES */}

              <section
                style={{
                  ...estiloPainel,
                  borderColor: '#438761',
                  marginBottom: '18px',
                }}
              >
                <div
                  className="ec-alerta-cabecalho"
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        fontSize: '19px',
                      }}
                    >
                      📅
                    </span>

                    <strong
                      style={{
                        fontSize: '16px',
                        color: '#83d5a4',
                        lineHeight: 1.35,
                      }}
                    >
                      Consultar validades
                    </strong>
                  </div>

                  <strong
                    style={{
                      fontSize: '20px',
                      color: '#83d5a4',
                      flexShrink: 0,
                    }}
                  >
                    {
                      alertas.todasValidades
                        .length
                    }
                  </strong>

                  <button
                    type="button"
                    aria-expanded={
                      validadesAbertas
                    }
                    aria-controls="consulta-validades"
                    onClick={
                      alternarValidades
                    }
                    style={{
                      ...estiloBotao,
                      color: '#83d5a4',
                      border:
                        '1px solid #438761',
                      background:
                        validadesAbertas
                          ? '#183b26'
                          : 'transparent',
                    }}
                  >
                    {validadesAbertas
                      ? 'Fechar ▴'
                      : 'Ver ▾'}
                  </button>
                </div>

                <div
                  id="consulta-validades"
                  hidden={
                    !validadesAbertas
                  }
                >
                  {validadesAbertas && (
                    <>
                      {/* BUSCA DE VALIDADES */}

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          marginTop: '14px',
                          marginBottom: '10px',
                        }}
                      >
                        <input
                          type="search"
                          aria-label="Buscar gênero ou lote"
                          value={
                            buscaValidade
                          }
                          onChange={(event) =>
                            setBuscaValidade(
                              event.target.value
                            )
                          }
                          placeholder="Buscar gênero ou lote..."
                          style={
                            estiloBusca
                          }
                        />

                        {buscaValidade && (
                          <button
                            type="button"
                            onClick={() =>
                              setBuscaValidade('')
                            }
                            style={
                              estiloBotaoNeutro
                            }
                          >
                            Limpar
                          </button>
                        )}
                      </div>

                      {/* FILTROS DE VALIDADE */}

                      <div
                        className="ec-filtros-validade"
                      >
                        {(
                          [
                            {
                              id: 'todos',
                              nome: 'Todos',
                              cor: '#d4e2d9',
                            },
                            {
                              id: 'vencidos',
                              nome: 'Vencidos',
                              cor: '#f87171',
                            },
                            {
                              id: 'aVencer',
                              nome: 'Até 30 dias',
                              cor: '#eab308',
                            },
                            {
                              id: 'validos',
                              nome: 'Acima de 30 dias',
                              cor: '#83d5a4',
                            },
                          ] as const
                        ).map((filtro) => (
                          <button
                            key={filtro.id}
                            type="button"
                            aria-pressed={
                              filtroValidade ===
                              filtro.id
                            }
                            onClick={() =>
                              setFiltroValidade(
                                filtro.id
                              )
                            }
                            style={{
                              ...estiloBotao,
                              minHeight: '38px',
                              fontSize: '12px',
                              padding: '6px 8px',
                              color: filtro.cor,

                              border:
                                filtroValidade ===
                                filtro.id
                                  ? `1px solid ${filtro.cor}`
                                  : '1px solid #355143',

                              background:
                                filtroValidade ===
                                filtro.id
                                  ? `${filtro.cor}18`
                                  : 'transparent',
                            }}
                          >
                            {filtro.nome}
                          </button>
                        ))}
                      </div>

                      <p
                        style={{
                          ...estiloInformacao,
                          fontSize: '12px',
                          marginBottom: '10px',
                        }}
                      >
                        {
                          validadesFiltradas.length
                        }{' '}
                        lote(s) com saldo em estoque
                      </p>

                      {/* RELAÇÃO DE VALIDADES */}

                      {validadesFiltradas.length ===
                        0 && (
                        <p
                          style={{
                            ...estiloInformacao,
                            padding: '10px 0',
                          }}
                        >
                          Nenhum lote encontrado
                          para esta consulta.
                        </p>
                      )}

                      {validadesFiltradas.map(
                        (item) => {
                          const cor =
                            corValidade(
                              item.diasRestantes
                            );

                          return (
                            <article
                              key={item.id}
                              style={{
                                background:
                                  '#102018',

                                border:
                                  '1px solid #284334',

                                borderLeft:
                                  `3px solid ${cor}`,

                                borderRadius:
                                  '8px',

                                padding: '10px',

                                marginBottom:
                                  '8px',
                              }}
                            >
                              <div
                                style={
                                  estiloLinha
                                }
                              >
                                <strong
                                  style={{
                                    flex: 1,
                                    minWidth: 0,
                                    fontSize: '16px',
                                    overflowWrap:
                                      'anywhere',
                                  }}
                                >
                                  {item.nome}
                                </strong>

                                <strong
                                  style={{
                                    fontSize: '16px',
                                    whiteSpace:
                                      'nowrap',
                                    flexShrink: 0,
                                    color: '#eef7f1',
                                  }}
                                >
                                  {formatarQuantidade(
                                    item.quantidade
                                  )}{' '}

                                  {item.unidade}
                                </strong>
                              </div>

                              <p
                                style={
                                  estiloInformacao
                                }
                              >
                                Lote:{' '}
                                {item.lote ||
                                  'Não informado'}
                              </p>

                              {item.locais.length >
                                0 && (
                                <p
                                  style={
                                    estiloInformacao
                                  }
                                >
                                  Local:{' '}

                                  {item.locais.join(
                                    ' · '
                                  )}
                                </p>
                              )}

                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  alignItems:
                                    'center',
                                  justifyContent:
                                    'space-between',
                                  gap: '5px',
                                  marginTop: '8px',
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: '14px',
                                    color: '#dce9e0',
                                  }}
                                >
                                  Validade:{' '}

                                  <strong
                                    style={{
                                      color: cor,
                                    }}
                                  >
                                    {formatarData(
                                      item.validade
                                    )}
                                  </strong>
                                </span>

                                <span
                                  style={{
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    color: cor,
                                  }}
                                >
                                  {textoValidade(
                                    item.diasRestantes
                                  )}
                                </span>
                              </div>

                              {item.situacao ===
                                'INATIVO' && (
                                <p
                                  style={
                                    estiloInformacao
                                  }
                                >
                                  Gênero inativo
                                </p>
                              )}
                            </article>
                          );
                        }
                      )}
                    </>
                  )}
                </div>
              </section>
            </>
          )}

          {/* ESTOQUE GERAL */}

          {erro ? (
            <div
              role="alert"
              className="error"
            >
              {erro}
            </div>
          ) : (
            <>
              <div
                style={{
                  ...estiloLinha,
                  flexWrap: 'wrap',
                  marginBottom: '10px',
                }}
              >
                <div>
                  <h2
                    className="ec-titulo-secao"
                    style={{
                      margin: 0,
                    }}
                  >
                    Estoque geral
                  </h2>

                  <p
                    style={
                      estiloInformacao
                    }
                  >
                    {
                      estoqueConsolidado
                        .length
                    }{' '}
                    gêneros cadastrados
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: '6px',
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    type="button"
                    onClick={expandirTudo}
                    style={
                      estiloBotaoNeutro
                    }
                  >
                    Expandir
                  </button>

                  <button
                    type="button"
                    onClick={recolherTudo}
                    style={
                      estiloBotaoNeutro
                    }
                  >
                    Recolher
                  </button>
                </div>
              </div>

              {/* BUSCA DE GÊNEROS */}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  marginBottom: '12px',
                }}
              >
                <input
                  type="search"
                  aria-label="Buscar gênero"
                  value={busca}
                  onChange={(event) =>
                    setBusca(
                      event.target.value
                    )
                  }
                  placeholder="Buscar gênero..."
                  style={estiloBusca}
                />

                {busca && (
                  <button
                    type="button"
                    onClick={() =>
                      setBusca('')
                    }
                    style={
                      estiloBotaoNeutro
                    }
                  >
                    Limpar
                  </button>
                )}
              </div>

              {estoqueFiltrado.length ===
                0 && (
                <p
                  style={{
                    ...estiloInformacao,
                    padding: '8px 0',
                  }}
                >
                  {busca
                    ? 'Nenhum gênero encontrado.'
                    : 'Nenhum gênero cadastrado nesta classe.'}
                </p>
              )}

              {/* GRUPOS DE GÊNEROS */}

              {grupos.map((grupo) => {
                const aberto =
                  Boolean(busca.trim()) ||
                  gruposAbertos.includes(
                    grupo.id
                  );

                return (
                  <section
                    key={grupo.id}
                    style={{
                      ...estiloPainel,
                      marginBottom: '8px',
                    }}
                  >
                    <div
                      style={estiloLinha}
                    >
                      <div
                        style={{
                          flex: 1,
                          minWidth: 0,
                        }}
                      >
                        <strong
                          style={{
                            fontSize: '17px',
                            lineHeight: 1.35,
                            overflowWrap:
                              'anywhere',
                          }}
                        >
                          {grupo.nome}
                        </strong>

                        <p
                          style={
                            estiloInformacao
                          }
                        >
                          {grupo.itens.length}{' '}
                          gêneros
                          {' · '}

                          {somarPorUnidade(
                            grupo.itens
                          )}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-expanded={aberto}
                        aria-label={
                          `${aberto ? 'Fechar' : 'Ver'} ${grupo.nome}`
                        }
                        disabled={
                          Boolean(busca.trim())
                        }
                        onClick={() =>
                          alternarGrupo(
                            grupo.id
                          )
                        }
                        style={{
                          ...estiloBotaoNeutro,
                          minWidth: '44px',
                          fontSize: '17px',
                        }}
                      >
                        {aberto ? '▴' : '▾'}
                      </button>
                    </div>

                    {/* CATEGORIAS */}

                    {aberto && (
                      <div
                        style={{
                          marginTop: '8px',
                          borderTop:
                            '1px solid #284334',
                        }}
                      >
                        {categoriasDoGrupo(
                          grupo.itens
                        ).map(
                          (categoria) => {
                            const chave =
                              `${grupo.id}:${categoria.id}`;

                            const categoriaAberta =
                              Boolean(
                                busca.trim()
                              ) ||
                              categoriasAbertas.includes(
                                chave
                              );

                            return (
                              <section
                                key={chave}
                                className="ec-categoria"
                              >
                                <div
                                  style={
                                    estiloLinha
                                  }
                                >
                                  <div
                                    style={{
                                      flex: 1,
                                      minWidth: 0,
                                    }}
                                  >
                                    <strong
                                      style={{
                                        fontSize: '16px',
                                        lineHeight: 1.35,
                                        color: '#dce9e0',
                                        overflowWrap:
                                          'anywhere',
                                      }}
                                    >
                                      {categoria.nome}
                                    </strong>

                                    <p
                                      style={
                                        estiloInformacao
                                      }
                                    >
                                      {somarPorUnidade(
                                        categoria.itens
                                      )}
                                    </p>
                                  </div>

                                  <button
                                    type="button"
                                    aria-expanded={
                                      categoriaAberta
                                    }
                                    aria-label={
                                      `${categoriaAberta ? 'Fechar' : 'Ver'} ${categoria.nome}`
                                    }
                                    disabled={
                                      Boolean(
                                        busca.trim()
                                      )
                                    }
                                    onClick={() =>
                                      alternarCategoria(
                                        chave
                                      )
                                    }
                                    style={{
                                      ...estiloBotaoNeutro,
                                      minWidth: '44px',
                                      fontSize: '17px',
                                      background:
                                        'transparent',
                                    }}
                                  >
                                    {categoriaAberta
                                      ? '▴'
                                      : '▾'}
                                  </button>
                                </div>

                                {/* GÊNEROS CONSOLIDADOS */}

                                {categoriaAberta && (
                                  <div
                                    style={{
                                      marginTop: '6px',
                                    }}
                                  >
                                    {categoria.itens.map(
                                      (item) => (
                                        <div
                                          key={
                                            item.genero.id
                                          }
                                          className="ec-genero"
                                          style={
                                            estiloLinha
                                          }
                                        >
                                          <div
                                            style={{
                                              flex: 1,
                                              minWidth: 0,
                                            }}
                                          >
                                            <span
                                              style={{
                                                fontSize: '15px',
                                                lineHeight: 1.4,
                                                overflowWrap:
                                                  'anywhere',
                                              }}
                                            >
                                              {
                                                item.genero.nome
                                              }
                                            </span>

                                            {item.genero.situacao ===
                                              'INATIVO' && (
                                              <p
                                                style={{
                                                  ...estiloInformacao,
                                                  fontSize: '13px',
                                                }}
                                              >
                                                Inativo
                                              </p>
                                            )}
                                          </div>

                                          <strong
                                            style={{
                                              fontSize: '16px',
                                              fontWeight: 700,
                                              whiteSpace:
                                                'nowrap',
                                              flexShrink: 0,
                                              color:
                                                item.quantidade <= 0
                                                  ? '#f87171'
                                                  : '#eef7f1',
                                              fontVariantNumeric:
                                                'tabular-nums',
                                            }}
                                          >
                                            {formatarQuantidade(
                                              item.quantidade
                                            )}{' '}

                                            {
                                              item.genero.unidade.sigla
                                            }
                                          </strong>
                                        </div>
                                      )
                                    )}
                                  </div>
                                )}
                              </section>
                            );
                          }
                        )}
                      </div>
                    )}
                  </section>
                );
              })}
            </>
          )}
        </>
      )}

      {/* ESTILOS EXCLUSIVOS DA CONSULTA */}

      <style>{`
        .estoque-compacto {
          box-sizing: border-box;
          width: 100%;
        }

        .estoque-compacto .ec-titulo-secao {
          font-size: 18px;
          font-weight: 700;
          line-height: 1.35;
          margin: 12px 0 9px;
        }

        .estoque-compacto .ec-alerta-cabecalho {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          min-width: 0;
        }

        .estoque-compacto .ec-filtros-validade {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 10px;
        }

        .estoque-compacto .ec-categoria {
          padding: 9px 0 7px 5px;
          border-bottom: 1px solid #284334;
          min-width: 0;
        }

        .estoque-compacto .ec-categoria:last-child {
          border-bottom: 0;
          padding-bottom: 2px;
        }

        .estoque-compacto .ec-genero {
          padding: 8px 2px;
          border-top: 1px solid #23392c;
          min-width: 0;
        }

        .estoque-compacto button:focus-visible {
          outline: 2px solid #a8d9b9;
          outline-offset: 3px;
        }

        .estoque-compacto button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 600px) {
          .estoque-compacto .ec-alerta-cabecalho {
            gap: 6px;
          }

          .estoque-compacto .ec-titulo-secao {
            font-size: 17px;
          }

          .estoque-compacto .ec-categoria {
            padding-left: 2px;
          }

          .estoque-compacto .ec-genero {
            padding: 8px 0;
          }

          .estoque-compacto .ec-filtros-validade {
            display: grid;
            grid-template-columns: 1fr 1fr;
          }

          .estoque-compacto .ec-filtros-validade button {
            width: 100% !important;
          }
        }

        @media (max-width: 340px) {
          .estoque-compacto .ec-alerta-cabecalho {
            flex-wrap: wrap;
          }
        }
      `}</style>
    </div>
  );
}
