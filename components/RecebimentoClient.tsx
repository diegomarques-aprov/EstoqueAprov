'use client';

import {
  useEffect,
  useMemo,
  useState,
} from 'react';

type G = {
  id: string;
  nome: string;
  classe: 'QS' | 'QR';
  controlaLote: boolean;
  controlaValidade: boolean;
  unidade: {
    sigla: string;
  };
  localPadraoId?: string | null;
};

type L = {
  id: string;
  nome: string;
};

type Item = {
  id: number;
  aberto: boolean;
  generoId: string;
  localId: string;
  quantidade: string;
  valorUnitario: string;
  lote: string;
  validade: string;
};

type CampoItem =
  | 'generoId'
  | 'localId'
  | 'quantidade'
  | 'valorUnitario'
  | 'lote'
  | 'validade';

const vazio = (id = 1): Item => ({
  id,
  aberto: true,
  generoId: '',
  localId: '',
  quantidade: '',
  valorUnitario: '',
  lote: '',
  validade: '',
});

const estiloSecao = {
  background: '#0c1811',
  border: '1px solid #284334',
  borderRadius: '14px',
  padding: '16px',
  marginBottom: '14px',
};

const estiloTituloSecao = {
  display: 'flex',
  alignItems: 'center',
  gap: '9px',
  marginBottom: '14px',
};

const estiloLinha = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '10px',
};

function formatar(valor: number) {
  return valor.toLocaleString('pt-BR', {
    maximumFractionDigits: 3,
  });
}

function moeda(valor: number) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export default function RecebimentoClient() {
  const [classe, setClasse] =
    useState<'QS' | 'QR'>('QS');

  const [generos, setGeneros] =
    useState<G[]>([]);

  const [locais, setLocais] =
    useState<L[]>([]);

  const [itens, setItens] =
    useState<Item[]>([vazio()]);

  const [proximoId, setProximoId] =
    useState(2);

  const [data, setData] = useState(
    () =>
      new Date()
        .toISOString()
        .slice(0, 10)
  );

  const [origem, setOrigem] =
    useState('');

  const [documento, setDocumento] =
    useState('');

  const [observacao, setObservacao] =
    useState('');

  const [msg, setMsg] =
    useState('');

  const [busy, setBusy] =
    useState(false);

  const [revisar, setRevisar] =
    useState(false);

  useEffect(() => {
    let ativo = true;

    Promise.all([
      fetch(
        '/api/generos?classe=' +
          classe
      ).then((r) => r.json()),

      fetch('/api/locais').then(
        (r) => r.json()
      ),
    ])
      .then(([g, l]) => {
        if (!ativo) return;

        setGeneros(g);
        setLocais(l);
        setItens([vazio()]);
        setProximoId(2);
        setRevisar(false);
      })
      .catch(() => {
        if (ativo) {
          setMsg(
            'Não foi possível carregar os gêneros e locais.'
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [classe]);

  const gs = (id: string) =>
    generos.find(
      (g) => g.id === id
    );

  function adicionarItem() {
    setItens((atuais) => [
      vazio(proximoId),

      ...atuais.map((item) => ({
        ...item,
        aberto: false,
      })),
    ]);

    setProximoId((id) => id + 1);
    setRevisar(false);
    setMsg('');
  }

  function alternarItem(id: number) {
    setItens((atuais) =>
      atuais.map((item) => ({
        ...item,
        aberto:
          item.id === id
            ? !item.aberto
            : false,
      }))
    );
  }

  function removerItem(id: number) {
    setItens((atuais) => {
      if (atuais.length <= 1) {
        return atuais;
      }

      const restantes = atuais.filter(
        (item) => item.id !== id
      );

      if (
        !restantes.some(
          (item) => item.aberto
        )
      ) {
        return restantes.map(
          (item, indice) => ({
            ...item,
            aberto: indice === 0,
          })
        );
      }

      return restantes;
    });

    setRevisar(false);
    setMsg('');
  }

  function update(
    id: number,
    k: CampoItem,
    v: string
  ) {
    setItens((atuais) =>
      atuais.map((item) =>
        item.id === id
          ? {
              ...item,
              [k]: v,
            }
          : item
      )
    );

    setRevisar(false);
  }

  const total = useMemo(
    () =>
      itens.reduce(
        (s, i) =>
          s +
          (Number(i.quantidade) || 0) *
            (Number(
              i.valorUnitario
            ) || 0),
        0
      ),
    [itens]
  );

  function escolher(
    id: number,
    generoId: string
  ) {
    const g = gs(generoId);

    setItens((atuais) =>
      atuais.map((item) =>
        item.id === id
          ? {
              ...item,
              generoId,
              localId:
                g?.localPadraoId ||
                item.localId,
              lote: '',
              validade: '',
            }
          : item
      )
    );

    setRevisar(false);
  }

  function itemPreenchido(item: Item) {
    const g = gs(item.generoId);

    return Boolean(
      g &&
        Number(item.quantidade) > 0 &&
        item.localId &&
        (!g.controlaLote ||
          item.lote.trim()) &&
        (!g.controlaValidade ||
          item.validade)
    );
  }

  function abrirItem(id: number) {
    setItens((atuais) =>
      atuais.map((item) => ({
        ...item,
        aberto: item.id === id,
      }))
    );
  }

  function validar() {
    for (const i of itens) {
      const g = gs(i.generoId);

      if (!g) {
        abrirItem(i.id);

        return `Item ${i.id}: selecione o gênero.`;
      }

      if (
        !(Number(i.quantidade) > 0)
      ) {
        abrirItem(i.id);

        return `${g.nome}: informe uma quantidade válida.`;
      }

      if (!i.localId) {
        abrirItem(i.id);

        return `${g.nome}: informe o local de armazenamento.`;
      }

      if (
        g.controlaLote &&
        !i.lote.trim()
      ) {
        abrirItem(i.id);

        return `${g.nome}: informe o lote.`;
      }

      if (
        g.controlaValidade &&
        !i.validade
      ) {
        abrirItem(i.id);

        return `${g.nome}: informe a validade.`;
      }
    }

    return '';
  }

  async function confirmar() {
    if (busy) return;

    const e = validar();

    if (e) {
      setMsg(e);
      setRevisar(false);
      return;
    }

    setBusy(true);
    setMsg('');

    try {
      const r = await fetch(
        '/api/recebimentos',
        {
          method: 'POST',

          headers: {
            'content-type':
              'application/json',
          },

          body: JSON.stringify({
            classe,
            data,

            origem:
              origem || undefined,

            documento:
              documento || undefined,

            observacao:
              observacao || undefined,

            itens: [...itens]
              .sort(
                (a, b) => a.id - b.id
              )
              .map((i) => ({
                generoId: i.generoId,
                localId: i.localId,

                quantidade: Number(
                  i.quantidade
                ),

                valorUnitario:
                  i.valorUnitario === ''
                    ? null
                    : Number(
                        i.valorUnitario
                      ),

                lote: i.lote || null,

                validade:
                  i.validade || null,
              })),
          }),
        }
      );

      const j = await r.json();

      if (!r.ok) {
        setMsg(
          j.error ||
            'Não foi possível concluir.'
        );

        return;
      }

      setMsg(
        `Recebimento nº ${j.numero} confirmado e estoque atualizado.`
      );

      setItens([vazio()]);
      setProximoId(2);
      setRevisar(false);
      setDocumento('');
      setObservacao('');
    } catch {
      setMsg(
        'Não foi possível confirmar a resposta do servidor. Consulte os recebimentos registrados antes de tentar novamente.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* QS / QR */}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            '1fr 1fr',
          gap: '8px',
          marginBottom: '18px',
        }}
      >
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            setClasse('QS')
          }
          style={{
            minHeight: '48px',
            borderRadius: '11px',

            border:
              classe === 'QS'
                ? '1px solid #2b8a57'
                : '1px solid #355143',

            background:
              classe === 'QS'
                ? '#2b8a57'
                : '#0c1811',

            color: '#eef7f1',
            fontSize: '15px',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          QS
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() =>
            setClasse('QR')
          }
          style={{
            minHeight: '48px',
            borderRadius: '11px',

            border:
              classe === 'QR'
                ? '1px solid #2b8a57'
                : '1px solid #355143',

            background:
              classe === 'QR'
                ? '#2b8a57'
                : '#0c1811',

            color: '#eef7f1',
            fontSize: '15px',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          QR
        </button>
      </div>

      {/* MENSAGENS */}

      {msg && (
        <div
          className={
            msg.includes(
              'confirmado e estoque atualizado'
            )
              ? 'success'
              : 'error'
          }
        >
          {msg}
        </div>
      )}

      {/* DADOS DO RECEBIMENTO */}

      <section style={estiloSecao}>
        <div
          style={estiloTituloSecao}
        >
          <span
            style={{
              fontSize: '21px',
            }}
          >
            📝
          </span>

          <div>
            <strong
              style={{
                fontSize: '17px',
              }}
            >
              Dados do recebimento
            </strong>

            <div
              className="muted"
              style={{
                fontSize: '13px',
                marginTop: '2px',
              }}
            >
              Entrada {classe}
            </div>
          </div>
        </div>

        <div className="grid">
          <label>
            Data

            <input
              type="date"
              value={data}
              disabled={busy}
              onChange={(e) =>
                setData(
                  e.target.value
                )
              }
            />
          </label>

          <label>
            Origem

            <input
              value={origem}
              disabled={busy}
              onChange={(e) =>
                setOrigem(
                  e.target.value
                )
              }
              placeholder={
                classe === 'QS'
                  ? 'Ex.: B Sup'
                  : 'Ex.: Fornecedor'
              }
            />
          </label>

          <label>
            Documento

            <input
              value={documento}
              disabled={busy}
              onChange={(e) =>
                setDocumento(
                  e.target.value
                )
              }
              placeholder="Relação, NF, documento..."
            />
          </label>
        </div>

        <label>
          Observação

          <input
            value={observacao}
            disabled={busy}
            onChange={(e) =>
              setObservacao(
                e.target.value
              )
            }
            placeholder="Observação opcional"
          />
        </label>
      </section>

      {/* GÊNEROS RECEBIDOS */}

      <section style={estiloSecao}>
        <div
          style={{
            ...estiloLinha,
            flexWrap: 'wrap',
            marginBottom: '14px',
          }}
        >
          <div>
            <strong
              style={{
                fontSize: '17px',
              }}
            >
              Gêneros recebidos
            </strong>

            <div
              className="muted"
              style={{
                fontSize: '13px',
                marginTop: '3px',
              }}
            >
              {itens.length} item(ns)
              no recebimento.
            </div>
          </div>

          <button
            type="button"
            className="linkbtn"
            disabled={busy}
            onClick={adicionarItem}
            style={{
              minHeight: '38px',
              fontWeight: 700,
            }}
          >
            + Adicionar
          </button>
        </div>

        {itens.map((i) => {
          const g = gs(i.generoId);

          const preenchido =
            itemPreenchido(i);

          return (
            <article
              className="itembox"
              key={i.id}
              style={{
                marginBottom: '10px',

                padding: i.aberto
                  ? '15px'
                  : '12px',

                border: i.aberto
                  ? '1px solid #438761'
                  : '1px solid #284334',

                borderRadius: '12px',

                background: i.aberto
                  ? '#102018'
                  : '#0c1811',
              }}
            >
              {/* CABEÇALHO EXPANSÍVEL */}

              <div
                style={{
                  ...estiloLinha,

                  marginBottom:
                    i.aberto
                      ? '12px'
                      : '0',

                  paddingBottom:
                    i.aberto
                      ? '10px'
                      : '0',

                  borderBottom:
                    i.aberto
                      ? '1px solid rgba(255,255,255,0.08)'
                      : 'none',
                }}
              >
                <button
                  type="button"
                  disabled={busy}
                  aria-expanded={i.aberto}
                  onClick={() =>
                    alternarItem(i.id)
                  }
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent:
                      'space-between',
                    gap: '10px',
                    flex: 1,
                    minWidth: 0,
                    padding: '3px 0',
                    background:
                      'transparent',
                    border: 'none',
                    color: '#eef7f1',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div
                    style={{
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        fontSize: i.aberto
                          ? '14px'
                          : '12px',

                        color: i.aberto
                          ? '#eef7f1'
                          : '#a9b9af',

                        fontWeight: 700,
                      }}
                    >
                      Item {i.id}
                    </div>

                    {!i.aberto && (
                      <div
                        style={{
                          fontSize: '15px',
                          fontWeight: 700,
                          marginTop: '4px',
                          overflowWrap:
                            'anywhere',
                        }}
                      >
                        <span
                          style={{
                            color:
                              preenchido
                                ? '#69c58f'
                                : '#f59e0b',

                            marginRight:
                              '7px',
                          }}
                        >
                          {preenchido
                            ? '✓'
                            : '○'}
                        </span>

                        {g
                          ? g.nome
                          : 'Item não preenchido'}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    {!i.aberto && g && (
                      <strong
                        style={{
                          fontSize: '14px',
                          whiteSpace:
                            'nowrap',
                        }}
                      >
                        {i.quantidade
                          ? formatar(
                              Number(
                                i.quantidade
                              )
                            )
                          : '—'}

                        {' '}

                        {g.unidade.sigla}
                      </strong>
                    )}

                    <span
                      style={{
                        color: '#a9b9af',
                        fontSize: '17px',
                      }}
                    >
                      {i.aberto
                        ? '▴'
                        : '▾'}
                    </span>
                  </div>
                </button>

                {itens.length > 1 && (
                  <button
                    type="button"
                    className="dangerlink"
                    disabled={busy}
                    onClick={() =>
                      removerItem(i.id)
                    }
                    style={{
                      fontSize: '11px',
                      flexShrink: 0,
                      padding: '6px 0',
                    }}
                  >
                    Remover
                  </button>
                )}
              </div>

              {/* FORMULÁRIO EXPANDIDO */}

              {i.aberto && (
                <>
                  {/* GÊNERO */}

                  <label>
                    Gênero

                    <select
                      value={i.generoId}
                      disabled={busy}
                      onChange={(e) =>
                        escolher(
                          i.id,
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        Selecione...
                      </option>

                      {generos.map(
                        (x) => (
                          <option
                            key={x.id}
                            value={x.id}
                          >
                            {x.nome}
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  {/* QUANTIDADE / LOCAL */}

                  <div className="grid">
                    <label>
                      Quantidade{' '}

                      {g &&
                        `(${g.unidade.sigla})`}

                      <input
                        type="number"
                        min="0"
                        step="0.001"
                        inputMode="decimal"
                        disabled={busy}
                        value={
                          i.quantidade
                        }
                        onChange={(e) =>
                          update(
                            i.id,
                            'quantidade',
                            e.target.value
                          )
                        }
                        placeholder="0"
                      />
                    </label>

                    <label>
                      Local de
                      armazenamento

                      <select
                        value={i.localId}
                        disabled={busy}
                        onChange={(e) =>
                          update(
                            i.id,
                            'localId',
                            e.target.value
                          )
                        }
                      >
                        <option value="">
                          Selecione...
                        </option>

                        {locais.map(
                          (x) => (
                            <option
                              key={x.id}
                              value={x.id}
                            >
                              {x.nome}
                            </option>
                          )
                        )}
                      </select>
                    </label>
                  </div>

                  {/* LOTE / VALIDADE */}

                  {(g?.controlaLote ||
                    g?.controlaValidade) && (
                    <div className="grid">
                      {g?.controlaLote && (
                        <label>
                          Lote

                          <input
                            value={i.lote}
                            disabled={busy}
                            onChange={(e) =>
                              update(
                                i.id,
                                'lote',
                                e.target.value
                              )
                            }
                            placeholder="Informe o lote"
                          />
                        </label>
                      )}

                      {g?.controlaValidade && (
                        <label>
                          Validade

                          <input
                            type="date"
                            disabled={busy}
                            value={
                              i.validade
                            }
                            onChange={(e) =>
                              update(
                                i.id,
                                'validade',
                                e.target.value
                              )
                            }
                          />
                        </label>
                      )}
                    </div>
                  )}

                  {/* VALOR UNITÁRIO */}

                  <label>
                    Valor unitário (R$)

                    <input
                      type="number"
                      min="0"
                      step="0.0001"
                      inputMode="decimal"
                      disabled={busy}
                      value={
                        i.valorUnitario
                      }
                      onChange={(e) =>
                        update(
                          i.id,
                          'valorUnitario',
                          e.target.value
                        )
                      }
                      placeholder="0,00"
                    />
                  </label>

                  {g &&
                    !g.controlaLote && (
                      <div
                        className="muted"
                        style={{
                          fontSize: '13px',
                          paddingTop: '2px',
                        }}
                      >
                        Este gênero não
                        exige lote.
                      </div>
                    )}

                  {/* VALOR TOTAL DO ITEM */}

                  {i.quantidade &&
                    i.valorUnitario && (
                      <div
                        style={{
                          ...estiloLinha,
                          marginTop: '10px',
                          padding: '10px',
                          background:
                            '#0c1811',
                          borderRadius:
                            '9px',
                        }}
                      >
                        <span
                          className="muted"
                          style={{
                            fontSize: '13px',
                          }}
                        >
                          Total do item
                        </span>

                        <strong>
                          {moeda(
                            Number(
                              i.quantidade
                            ) *
                              Number(
                                i.valorUnitario
                              )
                          )}
                        </strong>
                      </div>
                    )}

                  {/* RECOLHER ITEM */}

                  {preenchido && (
                    <button
                      type="button"
                      className="linkbtn"
                      disabled={busy}
                      onClick={() =>
                        alternarItem(i.id)
                      }
                      style={{
                        width: '100%',
                        marginTop: '12px',
                        minHeight: '34px',
                        fontSize: '12px',
                        color: '#83d5a4',
                      }}
                    >
                      ✓ Recolher item
                    </button>
                  )}
                </>
              )}
            </article>
          );
        })}
      </section>

      {/* RESUMO E CONFIRMAÇÃO */}

      <section style={estiloSecao}>
        <div
          style={{
            marginBottom: '16px',
          }}
        >
          <div
            className="muted"
            style={{
              fontSize: '13px',
              marginBottom: '4px',
            }}
          >
            Valor informado do
            recebimento
          </div>

          <div className="big">
            {moeda(total)}
          </div>

          <div
            className="muted"
            style={{
              fontSize: '13px',
              marginTop: '5px',
            }}
          >
            {itens.length} item(ns)
            no recebimento
          </div>
        </div>

        {!revisar ? (
          <>
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => {
                const e = validar();

                if (e) {
                  setMsg(e);
                } else {
                  setMsg('');

                  setItens((atuais) =>
                    atuais.map(
                      (item) => ({
                        ...item,
                        aberto: false,
                      })
                    )
                  );

                  setRevisar(true);
                }
              }}
              style={{
                width: '100%',
              }}
            >
              Revisar recebimento
            </button>

            {msg &&
              !msg.includes(
                'confirmado e estoque atualizado'
              ) && (
                <div
                  className="error"
                  style={{
                    marginTop: '10px',
                  }}
                >
                  {msg}
                </div>
              )}
          </>
        ) : (
          <>
            <div
              style={{
                background:
                  'rgba(43,138,87,0.10)',

                border:
                  '1px solid #355143',

                borderRadius: '11px',
                padding: '13px',
                marginBottom: '14px',
              }}
            >
              <strong>
                Confira antes de
                confirmar
              </strong>

              <p
                className="muted"
                style={{
                  margin: '6px 0 0',
                  fontSize: '13px',
                }}
              >
                Verifique os gêneros,
                quantidades, locais,
                lotes, validades e o
                documento. A confirmação
                atualizará o estoque.
              </p>
            </div>

            {/* ITENS DA REVISÃO */}

            <div
              style={{
                marginBottom: '14px',
              }}
            >
              {[...itens]
                .sort(
                  (a, b) => a.id - b.id
                )
                .map((item) => {
                  const genero = gs(
                    item.generoId
                  );

                  const local =
                    locais.find(
                      (l) =>
                        l.id ===
                        item.localId
                    );

                  if (!genero) {
                    return null;
                  }

                  return (
                    <div
                      key={item.id}
                      style={{
                        padding: '10px 0',

                        borderBottom:
                          '1px solid rgba(255,255,255,0.08)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '12px',
                          color: '#a9b9af',
                          marginBottom:
                            '4px',
                        }}
                      >
                        Item {item.id}
                      </div>

                      <div
                        style={
                          estiloLinha
                        }
                      >
                        <strong>
                          {genero.nome}
                        </strong>

                        <strong
                          style={{
                            whiteSpace:
                              'nowrap',
                          }}
                        >
                          {formatar(
                            Number(
                              item.quantidade
                            )
                          )}

                          {' '}

                          {
                            genero.unidade
                              .sigla
                          }
                        </strong>
                      </div>

                      <div
                        className="muted"
                        style={{
                          fontSize: '13px',
                          marginTop: '5px',
                          lineHeight: 1.5,
                        }}
                      >
                        Local:{' '}
                        {local?.nome ||
                          'Não informado'}

                        {item.lote && (
                          <>
                            <br />

                            Lote:{' '}
                            {item.lote}
                          </>
                        )}

                        {item.validade && (
                          <>
                            <br />

                            Validade:{' '}

                            {item.validade
                              .split('-')
                              .reverse()
                              .join('/')}
                          </>
                        )}

                        {item.valorUnitario !==
                          '' && (
                          <>
                            <br />

                            Valor unitário:{' '}

                            {Number(
                              item.valorUnitario
                            ).toLocaleString(
                              'pt-BR',
                              {
                                style:
                                  'currency',
                                currency:
                                  'BRL',
                                maximumFractionDigits: 4,
                              }
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  '1fr 1fr',
                gap: '8px',
              }}
            >
              <button
                type="button"
                className="linkbtn"
                disabled={busy}
                onClick={() => {
                  setRevisar(false);

                  setItens((atuais) =>
                    atuais.map(
                      (item, indice) => ({
                        ...item,
                        aberto:
                          indice === 0,
                      })
                    )
                  );
                }}
              >
                Voltar e editar
              </button>

              <button
                type="button"
                className="btn"
                disabled={busy}
                onClick={confirmar}
              >
                {busy
                  ? 'Confirmando...'
                  : 'Confirmar'}
              </button>
            </div>

            {msg && (
              <div
                className="error"
                style={{
                  marginTop: '10px',
                }}
              >
                {msg}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
