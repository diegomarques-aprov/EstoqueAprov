
'use client';

import {
  useEffect,
  useMemo,
  useState,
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
};

type TipoAlerta =
  | 'prestesAcabar'
  | 'zerados'
  | 'aVencer'
  | 'vencidos';

type Agrupamento = {
  id: string;
  nome: string;
  itens: Estoque[];
};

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

const estiloLinha = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '10px',
};

const estiloBotao = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  width: 'auto',
  minWidth: '0',
  minHeight: '34px',
  padding: '6px 10px',
  borderRadius: '8px',
  fontSize: '12px',
  fontWeight: 700,
  lineHeight: 1.3,
  cursor: 'pointer',
};

const estiloPainel = {
  background: '#0c1811',
  border: '1px solid #284334',
  borderRadius: '11px',
  padding: '12px',
  marginBottom: '14px',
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
    const aSem = a.id.startsWith('sem-');
    const bSem = b.id.startsWith('sem-');

    if (aSem && !bSem) return 1;
    if (bSem && !aSem) return -1;

    return a.nome.localeCompare(
      b.nome,
      'pt-BR'
    );
  });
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
              !Array.isArray(dados.vencidos)
            ) {
              throw new Error(
                'Resposta de alertas inválida.'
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
  }

  function alternarAlerta(
    tipo: TipoAlerta
  ) {
    setAlertaAberto((atual) =>
      atual === tipo ? null : tipo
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

  /* CONSOLIDAR OS GÊNEROS */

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

  /* BUSCA RÁPIDA */

  function normalizar(valor: string) {
    return valor
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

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
    setBusca('');
  }

  /* RELAÇÃO DOS ALERTAS */

  function renderizarAlertas() {
    if (!alertaAberto) {
      return null;
    }

    const opcao = opcoesAlertas.find(
      (item) =>
        item.id === alertaAberto
    );

    if (!opcao) {
      return null;
    }

    const lista = alertas[alertaAberto];

    return (
      <div
        style={{
          ...estiloPainel,
          border: `1px solid ${opcao.cor}`,
          marginTop: '12px',
          marginBottom: 0,
        }}
      >
        <div
          style={{
            ...estiloLinha,
            marginBottom: '10px',
          }}
        >
          <strong
            style={{
              color: opcao.cor,
              fontSize: '14px',
            }}
          >
            {opcao.nome}
            {' ('}
            {lista.length}
            {')'}
          </strong>

          <button
            type="button"
            onClick={() =>
              setAlertaAberto(null)
            }
            style={{
              ...estiloBotao,
              background: 'transparent',
              border: '1px solid #355143',
              color: '#c3d2c9',
            }}
          >
            Fechar
          </button>
        </div>

        {lista.length === 0 && (
          <p
            className="muted"
            style={{
              margin: '8px 0',
              fontSize: '13px',
            }}
          >
            Nenhuma ocorrência.
          </p>
        )}

        {lista.map((item) => (
          <div
            key={item.id}
            style={{
              padding: '10px 0',
              borderBottom:
                '1px solid #23392c',
            }}
          >
            <div style={estiloLinha}>
              <strong
                style={{
                  fontSize: '14px',
                  overflowWrap: 'anywhere',
                }}
              >
                {item.nome}
              </strong>

              <strong
                style={{
                  fontSize: '14px',
                  whiteSpace: 'nowrap',
                  color: opcao.cor,
                }}
              >
                {formatarQuantidade(
                  item.quantidade
                )}{' '}
                {item.unidade}
              </strong>
            </div>

            {'estoqueMinimo' in item && (
              <div
                className="muted"
                style={{
                  fontSize: '12px',
                  marginTop: '4px',
                }}
              >
                {item.estoqueMinimo !==
                  null && (
                  <>
                    Mínimo:{' '}
                    {formatarQuantidade(
                      item.estoqueMinimo
                    )}{' '}
                    {item.unidade}
                  </>
                )}
              </div>
            )}

            {'validade' in item && (
              <>
                <div
                  className="muted"
                  style={{
                    fontSize: '12px',
                    marginTop: '4px',
                  }}
                >
                  Lote: {item.lote}
                  {' · '}
                  Validade:{' '}
                  {formatarData(
                    item.validade
                  )}
                </div>

                <div
                  style={{
                    fontSize: '12px',
                    color: opcao.cor,
                    marginTop: '4px',
                  }}
                >
                  {textoValidade(
                    item.diasRestantes
                  )}
                </div>

                {item.locais.length >
                  0 && (
                  <div
                    className="muted"
                    style={{
                      fontSize: '11px',
                      marginTop: '4px',
                    }}
                  >
                    {item.locais.join(
                      ' · '
                    )}
                  </div>
                )}
              </>
            )}

            {item.situacao ===
              'INATIVO' && (
              <div
                className="muted"
                style={{
                  fontSize: '11px',
                  marginTop: '4px',
                }}
              >
                Gênero inativo
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      {/* SELETOR QS / QR */}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '14px',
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
                minWidth: '66px',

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
            ...estiloBotao,
            background: '#0c1811',
            border: '1px solid #355143',
            color: '#c3d2c9',
          }}
        >
          ↻ Atualizar
        </button>
      </div>

      {carregando && (
        <p
          className="muted"
          style={{
            fontSize: '13px',
            padding: '10px 0',
          }}
        >
          Consultando estoque...
        </p>
      )}

      {!carregando && (
        <>
          {/* PAINEL DE ALERTAS */}

          <section style={estiloPainel}>
            <strong
              style={{
                display: 'block',
                fontSize: '15px',
                marginBottom: '10px',
              }}
            >
              Alertas do estoque
            </strong>

            {erroAlertas ? (
              <div className="error">
                {erroAlertas}
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '7px',
                  }}
                >
                  {opcoesAlertas.map(
                    (opcao) => {
                      const aberto =
                        alertaAberto ===
                        opcao.id;

                      return (
                        <button
                          key={opcao.id}
                          type="button"
                          aria-expanded={
                            aberto
                          }
                          onClick={() =>
                            alternarAlerta(
                              opcao.id
                            )
                          }
                          style={{
                            ...estiloBotao,

                            color:
                              opcao.cor,

                            border:
                              `1px solid ${opcao.cor}`,

                            background:
                              aberto
                                ? `${opcao.cor}20`
                                : 'transparent',
                          }}
                        >
                          <span>
                            {opcao.icone}
                          </span>

                          <span>
                            {opcao.nome}
                          </span>

                          <span
                            style={{
                              background:
                                `${opcao.cor}20`,
                              borderRadius:
                                '6px',
                              padding:
                                '2px 5px',
                            }}
                          >
                            {
                              alertas
                                .resumo[
                                opcao.id
                              ]
                            }
                          </span>

                          <span>
                            {aberto
                              ? '▴'
                              : '▾'}
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>

                {renderizarAlertas()}
              </>
            )}
          </section>

          {/* ESTOQUE GERAL */}

          {erro ? (
            <div className="error">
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
                  <strong
                    style={{
                      fontSize: '16px',
                    }}
                  >
                    Estoque geral
                  </strong>

                  <div
                    className="muted"
                    style={{
                      fontSize: '12px',
                      marginTop: '3px',
                    }}
                  >
                    {
                      estoqueConsolidado
                        .length
                    }{' '}
                    gêneros cadastrados
                  </div>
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
                    onClick={
                      expandirTudo
                    }
                    style={{
                      ...estiloBotao,
                      background:
                        'transparent',
                      border:
                        '1px solid #355143',
                      color: '#c3d2c9',
                    }}
                  >
                    Expandir
                  </button>

                  <button
                    type="button"
                    onClick={
                      recolherTudo
                    }
                    style={{
                      ...estiloBotao,
                      background:
                        'transparent',
                      border:
                        '1px solid #355143',
                      color: '#c3d2c9',
                    }}
                  >
                    Recolher
                  </button>
                </div>
              </div>

              {/* PESQUISA POR NOME */}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  marginBottom: '14px',
                }}
              >
                <input
                  type="search"
                  aria-label="Buscar gênero"
                  value={busca}
                  onChange={(e) =>
                    setBusca(
                      e.target.value
                    )
                  }
                  placeholder="Buscar gênero..."
                  style={{
                    flex: 1,
                    minWidth: 0,
                    margin: 0,
                    fontSize: '14px',
                    minHeight: '36px',
                  }}
                />

                {busca && (
                  <button
                    type="button"
                    onClick={() =>
                      setBusca('')
                    }
                    style={{
                      ...estiloBotao,
                      background:
                        'transparent',
                      border:
                        '1px solid #355143',
                      color: '#c3d2c9',
                    }}
                  >
                    Limpar
                  </button>
                )}
              </div>

              {estoqueFiltrado.length ===
                0 && (
                <p
                  className="muted"
                  style={{
                    fontSize: '13px',
                    padding: '12px 0',
                  }}
                >
                  {busca
                    ? 'Nenhum gênero encontrado.'
                    : 'Nenhum gênero cadastrado nesta classe.'}
                </p>
              )}

              {/* GRUPOS RECOLHÍVEIS */}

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
                      background:
                        '#0c1811',
                      border:
                        '1px solid #284334',
                      borderRadius:
                        '10px',
                      marginBottom:
                        '8px',
                      padding: '10px',
                    }}
                  >
                    <div
                      style={{
                        ...estiloLinha,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div
                        style={{
                          flex: 1,
                          minWidth: 0,
                        }}
                      >
                        <strong
                          style={{
                            fontSize:
                              '14px',
                          }}
                        >
                          {grupo.nome}
                        </strong>

                        <div
                          className="muted"
                          style={{
                            fontSize:
                              '11px',
                            marginTop:
                              '4px',
                          }}
                        >
                          {
                            grupo.itens
                              .length
                          }{' '}
                          gêneros
                          {' · '}
                          {somarPorUnidade(
                            grupo.itens
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-expanded={
                          aberto
                        }
                        disabled={
                          Boolean(
                            busca.trim()
                          )
                        }
                        onClick={() =>
                          alternarGrupo(
                            grupo.id
                          )
                        }
                        style={{
                          ...estiloBotao,
                          background:
                            '#14271b',
                          border:
                            '1px solid #355143',
                          color:
                            '#c3d2c9',
                        }}
                      >
                        {aberto
                          ? '▴'
                          : '▾'}
                      </button>
                    </div>

                    {/* CATEGORIAS */}

                    {aberto && (
                      <div
                        style={{
                          marginTop:
                            '12px',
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
                              <div
                                key={
                                  chave
                                }
                                style={{
                                  background:
                                    'rgba(255,255,255,0.025)',
                                  border:
                                    '1px solid #23392c',
                                  borderRadius:
                                    '8px',
                                  padding:
                                    '9px',
                                  marginBottom:
                                    '7px',
                                }}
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
                                        fontSize:
                                          '13px',
                                      }}
                                    >
                                      {
                                        categoria.nome
                                      }
                                    </strong>

                                    <div
                                      className="muted"
                                      style={{
                                        fontSize:
                                          '11px',
                                        marginTop:
                                          '3px',
                                      }}
                                    >
                                      {somarPorUnidade(
                                        categoria.itens
                                      )}
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    aria-expanded={
                                      categoriaAberta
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
                                      ...estiloBotao,
                                      background:
                                        'transparent',
                                      border:
                                        '1px solid #355143',
                                      color:
                                        '#c3d2c9',
                                    }}
                                  >
                                    {categoriaAberta
                                      ? '▴'
                                      : '▾'}
                                  </button>
                                </div>

                                {/* GÊNEROS */}

                                {categoriaAberta && (
                                  <div
                                    style={{
                                      marginTop:
                                        '8px',
                                    }}
                                  >
                                    {categoria.itens.map(
                                      (item) => (
                                        <div
                                          key={
                                            item
                                              .genero
                                              .id
                                          }
                                          style={{
                                            ...estiloLinha,
                                            padding:
                                              '9px 2px',
                                            borderTop:
                                              '1px solid #23392c',
                                          }}
                                        >
                                          <div
                                            style={{
                                              flex: 1,
                                              minWidth: 0,
                                            }}
                                          >
                                            <strong
                                              style={{
                                                fontSize:
                                                  '13px',
                                                overflowWrap:
                                                  'anywhere',
                                              }}
                                            >
                                              {
                                                item
                                                  .genero
                                                  .nome
                                              }
                                            </strong>

                                            {item
                                              .genero
                                              .situacao ===
                                              'INATIVO' && (
                                              <div
                                                className="muted"
                                                style={{
                                                  fontSize:
                                                    '10px',
                                                  marginTop:
                                                    '3px',
                                                }}
                                              >
                                                Inativo
                                              </div>
                                            )}
                                          </div>

                                          <strong
                                            style={{
                                              fontSize:
                                                '13px',
                                              whiteSpace:
                                                'nowrap',
                                            }}
                                          >
                                            {formatarQuantidade(
                                              item.quantidade
                                            )}{' '}
                                            {
                                              item
                                                .genero
                                                .unidade
                                                .sigla
                                            }
                                          </strong>
                                        </div>
                                      )
                                    )}
                                  </div>
                                )}
                              </div>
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
    </>
  );
}
