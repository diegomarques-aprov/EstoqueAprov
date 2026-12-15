
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import ConferenciaFLVClient from '@/components/ConferenciaFLVClient';
import NavegacaoInferior from '@/components/NavegacaoInferior';

export const dynamic = 'force-dynamic';

type Alerta = {
  id: string;
  nome: string;
  classe: string;
  situacao: string;
  unidade: string;
  quantidade: number;
  minimo?: number;
  lote?: string;
  validade?: string;
  diasRestantes?: number;
  locais?: string[];
};

const estiloBotao = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 'auto',
  minWidth: 0,
  minHeight: '34px',
  padding: '6px 12px',
  borderRadius: '8px',
  fontSize: '12px',
  fontWeight: 700,
  lineHeight: 1.4,
  textDecoration: 'none',
  background: '#183d2a',
  border: '1px solid #355143',
  color: '#eef7f1',
  cursor: 'pointer',
};

const estiloLinha = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '10px',
};

function estiloCard(cor: string) {
  return {
    border: `1px solid ${cor}55`,
    background: `${cor}09`,
    padding: '13px',
    marginBottom: '10px',
    borderRadius: '12px',
  };
}

function formatarQuantidade(valor: number) {
  return Number(valor).toLocaleString(
    'pt-BR',
    {
      maximumFractionDigits: 3,
    }
  );
}

function dataBR(data: string) {
  const [ano, mes, dia] =
    data.slice(0, 10).split('-');

  return `${dia}/${mes}/${ano}`;
}

function hojeLocalUTC() {
  const partes = new Intl.DateTimeFormat(
    'en-CA',
    {
      timeZone: 'America/Campo_Grande',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }
  ).formatToParts(new Date());

  const ano = Number(
    partes.find((p) => p.type === 'year')?.value
  );

  const mes = Number(
    partes.find((p) => p.type === 'month')?.value
  );

  const dia = Number(
    partes.find((p) => p.type === 'day')?.value
  );

  return new Date(
    Date.UTC(ano, mes - 1, dia)
  );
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

/* BOTÃO PEQUENO DE ACESSO */

function BotaoPequeno({
  href,
  texto,
}: {
  href: string;
  texto: string;
}) {
  return (
    <Link
      href={href}
      style={estiloBotao}
    >
      {texto}
    </Link>
  );
}

/* RELAÇÃO RECOLHÍVEL DE ALERTAS */

function PainelAlerta({
  titulo,
  descricao,
  icone,
  cor,
  itens,
}: {
  titulo: string;
  descricao: string;
  icone: string;
  cor: string;
  itens: Alerta[];
}) {
  return (
    <section
      className="card"
      style={estiloCard(
        itens.length > 0
          ? cor
          : '#355143'
      )}
    >
      <details>
        <summary
          style={{
            listStyle: 'none',
            cursor: 'pointer',
          }}
        >
          <div style={estiloLinha}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                flex: 1,
                minWidth: 0,
              }}
            >
              <span
                style={{
                  fontSize: '18px',
                  color:
                    itens.length > 0
                      ? cor
                      : '#a9b9af',
                }}
              >
                {icone}
              </span>

              <div>
                <strong
                  style={{
                    fontSize: '15px',
                  }}
                >
                  {titulo}
                </strong>

                <div
                  className="muted"
                  style={{
                    fontSize: '11px',
                    marginTop: '4px',
                  }}
                >
                  {descricao}
                </div>
              </div>
            </div>

            <span
              style={{
                ...estiloBotao,
                color:
                  itens.length > 0
                    ? cor
                    : '#a9b9af',
                background: 'transparent',
                border:
                  itens.length > 0
                    ? `1px solid ${cor}88`
                    : '1px solid #355143',
                flexShrink: 0,
              }}
            >
              {itens.length}
              {' · '}
              Ver ▾
            </span>
          </div>
        </summary>

        {/* LISTA DENTRO DO PRÓPRIO PAINEL */}

        <div
          style={{
            marginTop: '12px',
            borderTop:
              '1px solid #284334',
          }}
        >
          {itens.length === 0 && (
            <p
              className="muted"
              style={{
                fontSize: '12px',
                margin: '12px 0 0',
              }}
            >
              Nenhuma ocorrência.
            </p>
          )}

          {itens.map((item) => (
            <article
              key={item.id}
              style={{
                padding: '11px 0',
                borderBottom:
                  '1px solid #23392c',
              }}
            >
              <div style={estiloLinha}>
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <strong
                    style={{
                      fontSize: '14px',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {item.nome}
                  </strong>

                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '10px',
                      marginLeft: '7px',
                      padding: '2px 5px',
                      borderRadius: '5px',
                      background: '#183d2a',
                      border:
                        '1px solid #355143',
                    }}
                  >
                    {item.classe}
                  </span>
                </div>

                <strong
                  style={{
                    color: cor,
                    fontSize: '14px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {formatarQuantidade(
                    item.quantidade
                  )}{' '}
                  {item.unidade}
                </strong>
              </div>

              {item.minimo !== undefined && (
                <div
                  className="muted"
                  style={{
                    fontSize: '11px',
                    marginTop: '5px',
                  }}
                >
                  Estoque mínimo:{' '}
                  {formatarQuantidade(
                    item.minimo
                  )}{' '}
                  {item.unidade}
                </div>
              )}

              {item.lote && (
                <div
                  className="muted"
                  style={{
                    fontSize: '12px',
                    marginTop: '5px',
                  }}
                >
                  Lote: {item.lote}
                </div>
              )}

              {item.validade && (
                <div
                  className="muted"
                  style={{
                    fontSize: '12px',
                    marginTop: '4px',
                  }}
                >
                  Validade:{' '}
                  {dataBR(item.validade)}
                </div>
              )}

              {item.diasRestantes !==
                undefined && (
                <div
                  style={{
                    color: cor,
                    fontSize: '12px',
                    fontWeight: 700,
                    marginTop: '4px',
                  }}
                >
                  {textoValidade(
                    item.diasRestantes
                  )}
                </div>
              )}

              {item.locais &&
                item.locais.length > 0 && (
                  <div
                    className="muted"
                    style={{
                      fontSize: '11px',
                      marginTop: '4px',
                    }}
                  >
                    Local:{' '}
                    {item.locais.join(' · ')}
                  </div>
                )}

              {item.situacao === 'INATIVO' && (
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
            </article>
          ))}
        </div>
      </details>
    </section>
  );
}

export default async function AvisosPage() {
  const usuario = await currentUser();

  if (!usuario) {
    redirect('/login');
  }

  /* PERMISSÕES */

  const administrador =
    usuario.perfil === 'ADMIN_PRINCIPAL' ||
    usuario.perfil === 'ADMINISTRADOR';

  const chefeDeposito =
    usuario.perfil === 'CHEFE_DEPOSITO';

  const graduadoServico =
    usuario.perfil === 'GRADUADO_SERVICO';

  const podeVerEfetivo =
    administrador || graduadoServico;

  const podeVerEstoque =
    administrador ||
    chefeDeposito ||
    graduadoServico;

  /* DATAS */

  const hoje = hojeLocalUTC();

  const inicioHoje = hoje;

  const inicioAmanha = new Date(
    hoje.getTime() + 86400000
  );

  const fimAmanha = new Date(
    inicioAmanha.getTime() +
      86400000 -
      1
  );

  /* CONSULTAS */

  const [
    generos,
    arranchamentosAmanha,
    fechamentosPendentes,
  ] = await Promise.all([
    podeVerEstoque
      ? prisma.genero.findMany({
          include: {
            unidade: true,
            estoques: {
              include: {
                lote: true,
                local: true,
              },
            },
          },
          orderBy: {
            nome: 'asc',
          },
        })
      : Promise.resolve([]),

    podeVerEfetivo
      ? prisma.arranchamento.findMany({
          where: {
            data: {
              gte: inicioAmanha,
              lte: fimAmanha,
            },
          },

          select: {
            totalPrevisto: true,
            efetivoPlanejamento: true,
            refeicao: true,
          },

          orderBy: {
            refeicao: 'asc',
          },
        })
      : Promise.resolve([]),

    podeVerEfetivo
      ? prisma.arranchamento.findMany({
          where: {
            data: {
              lt: inicioHoje,
            },
            fechamentoRealizadoEm: null,
          },

          select: {
            data: true,
            refeicao: true,
          },

          orderBy: [
            { data: 'asc' },
            { refeicao: 'asc' },
          ],
        })
      : Promise.resolve([]),
  ]);

  /* ALERTAS DE QUANTIDADE */

  const prestesAcabar: Alerta[] = [];
  const zerados: Alerta[] = [];

  const mapaLotes =
    new Map<string, Alerta>();

  for (const genero of generos) {
    const quantidade =
      Math.round(
        genero.estoques.reduce(
          (total, estoque) =>
            total + Number(estoque.quantidade),
          0
        ) * 1000
      ) / 1000;

    const minimo =
      genero.estoqueMinimo == null
        ? undefined
        : Number(genero.estoqueMinimo);

    const item: Alerta = {
      id: genero.id,
      nome: genero.nome,
      classe: genero.classe,
      situacao: genero.situacao,
      unidade: genero.unidade.sigla,
      quantidade,
      minimo,
    };

    if (genero.situacao === 'ATIVO') {
      if (quantidade <= 0) {
        zerados.push(item);
      } else if (
        minimo !== undefined &&
        minimo > 0 &&
        quantidade < minimo
      ) {
        prestesAcabar.push(item);
      }
    }

    /* ALERTAS DE VALIDADE */

    for (const estoque of genero.estoques) {
      const saldo = Number(
        estoque.quantidade
      );

      if (saldo <= 0) {
        continue;
      }

      const lote = estoque.lote;

      if (!lote || !lote.validade) {
        continue;
      }

      const validade = new Date(
        lote.validade
      );

      const diaValidade = Date.UTC(
        validade.getUTCFullYear(),
        validade.getUTCMonth(),
        validade.getUTCDate()
      );

      const diasRestantes = Math.round(
        (diaValidade - hoje.getTime()) /
          86400000
      );

      if (diasRestantes > 30) {
        continue;
      }

      const existente = mapaLotes.get(
        lote.id
      );

      if (existente) {
        existente.quantidade =
          Math.round(
            (existente.quantidade + saldo) *
              1000
          ) / 1000;

        if (
          !existente.locais?.includes(
            estoque.local.nome
          )
        ) {
          existente.locais = [
            ...(existente.locais || []),
            estoque.local.nome,
          ];
        }
      } else {
        mapaLotes.set(lote.id, {
          id: lote.id,
          nome: genero.nome,
          classe: genero.classe,
          situacao: genero.situacao,
          unidade: genero.unidade.sigla,
          quantidade: saldo,
          lote: lote.numero,
          validade: validade
            .toISOString()
            .slice(0, 10),
          diasRestantes,
          locais: [
            estoque.local.nome,
          ],
        });
      }
    }
  }

  const lotes = Array.from(
    mapaLotes.values()
  );

  const aVencer = lotes
    .filter(
      (item) =>
        (item.diasRestantes ?? 31) >= 0 &&
        (item.diasRestantes ?? 31) <= 30
    )
    .sort(
      (a, b) =>
        (a.diasRestantes ?? 0) -
        (b.diasRestantes ?? 0)
    );

  const vencidos = lotes
    .filter(
      (item) =>
        (item.diasRestantes ?? 0) < 0
    )
    .sort(
      (a, b) =>
        (a.diasRestantes ?? 0) -
        (b.diasRestantes ?? 0)
    );

  prestesAcabar.sort(
    (a, b) =>
      a.nome.localeCompare(
        b.nome,
        'pt-BR'
      )
  );

  zerados.sort(
    (a, b) =>
      a.nome.localeCompare(
        b.nome,
        'pt-BR'
      )
  );

  /* EFETIVO DE AMANHÃ */

  const efetivoAmanhaInformado =
    arranchamentosAmanha.length > 0;

  const totalPrevistoAmanha =
    arranchamentosAmanha.reduce(
      (total, item) =>
        total + item.totalPrevisto,
      0
    );

  const totalPlanejamentoAmanha =
    arranchamentosAmanha.reduce(
      (total, item) =>
        total + item.efetivoPlanejamento,
      0
    );

  /* FECHAMENTOS PENDENTES */

  const pendenciasPorDia =
    new Map<string, number>();

  for (const item of fechamentosPendentes) {
    const data = item.data
      .toISOString()
      .slice(0, 10);

    pendenciasPorDia.set(
      data,
      (pendenciasPorDia.get(data) || 0) + 1
    );
  }

  const diasPendentes = Array.from(
    pendenciasPorDia.entries()
  ).map(
    ([data, quantidadeRefeicoes]) => ({
      data,
      quantidadeRefeicoes,
    })
  );

  /* LEMBRETES */

  const diaDaSemana =
    hoje.getUTCDay();

  const diaDoMes =
    hoje.getUTCDate();

  const exibirLembreteCardapio =
    administrador &&
    diaDaSemana === 5;

  const exibirLembreteQDAA =
    administrador &&
    diaDoMes >= 23 &&
    diaDoMes <= 25;

  const diasParaQDAA =
    25 - diaDoMes;

  const semOutrasPendencias =
    prestesAcabar.length === 0 &&
    zerados.length === 0 &&
    aVencer.length === 0 &&
    vencidos.length === 0 &&
    diasPendentes.length === 0 &&
    (
      !podeVerEfetivo ||
      efetivoAmanhaInformado
    ) &&
    !exibirLembreteCardapio &&
    !exibirLembreteQDAA;

  return (
    <main>
      <Link
        href="/inicio"
        className="back"
      >
        ← Início
      </Link>

      <header
        style={{
          marginTop: '18px',
          marginBottom: '18px',
        }}
      >
        <h1
          style={{
            marginBottom: '5px',
          }}
        >
          Painel de Avisos
        </h1>

        <p
          className="muted"
          style={{
            margin: 0,
            fontSize: '13px',
          }}
        >
          Alertas e pendências operacionais.
        </p>
      </header>

      {/* CONFERÊNCIA FLV RECOLHÍVEL */}

      {podeVerEstoque && (
        <section
          className="card"
          style={estiloCard('#eab308')}
        >
          <details>
            <summary
              style={{
                cursor: 'pointer',
                listStyle: 'none',
              }}
            >
              <div style={estiloLinha}>
                <strong
                  style={{
                    fontSize: '15px',
                  }}
                >
                  🥒 Conferência diária FLV
                </strong>

                <span style={estiloBotao}>
                  Ver ▾
                </span>
              </div>
            </summary>

            <div
              className="flv-compacto"
              style={{
                marginTop: '12px',
              }}
            >
              <ConferenciaFLVClient />
            </div>
          </details>
        </section>
      )}

      {/* FECHAMENTO DIÁRIO */}

      {podeVerEfetivo &&
        diasPendentes.length > 0 && (
          <section
            className="card"
            style={estiloCard('#ef4444')}
          >
            <details>
              <summary
                style={{
                  cursor: 'pointer',
                  listStyle: 'none',
                }}
              >
                <div style={estiloLinha}>
                  <div>
                    <strong
                      style={{
                        fontSize: '15px',
                      }}
                    >
                      ⚠ Fechamento pendente
                    </strong>

                    <div
                      className="muted"
                      style={{
                        fontSize: '11px',
                        marginTop: '4px',
                      }}
                    >
                      {diasPendentes.length}{' '}
                      dia(s) pendente(s)
                    </div>
                  </div>

                  <span style={estiloBotao}>
                    Ver ▾
                  </span>
                </div>
              </summary>

              <div
                style={{
                  marginTop: '12px',
                }}
              >
                {diasPendentes.map(
                  (pendencia) => (
                    <div
                      key={pendencia.data}
                      style={{
                        ...estiloLinha,
                        flexWrap: 'wrap',
                        padding: '10px 0',
                        borderTop:
                          '1px solid #284334',
                      }}
                    >
                      <div>
                        <strong
                          style={{
                            fontSize: '13px',
                          }}
                        >
                          {dataBR(
                            pendencia.data
                          )}
                        </strong>

                        <div
                          className="muted"
                          style={{
                            fontSize: '11px',
                          }}
                        >
                          {
                            pendencia.quantidadeRefeicoes
                          }{' '}
                          refeição(ões)
                        </div>
                      </div>

                      <BotaoPequeno
                        href={
                          `/efetivo/fechamento?data=${pendencia.data}`
                        }
                        texto="Realizar fechamento"
                      />
                    </div>
                  )
                )}
              </div>
            </details>
          </section>
        )}

      {/* EFETIVO DO DIA SEGUINTE */}

      {podeVerEfetivo && (
        <section
          className="card"
          style={estiloCard(
            efetivoAmanhaInformado
              ? '#2b8a57'
              : '#eab308'
          )}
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
                minWidth: '140px',
              }}
            >
              <strong
                style={{
                  fontSize: '15px',
                }}
              >
                {efetivoAmanhaInformado
                  ? '✓'
                  : '⚠'}{' '}
                Efetivo de amanhã
              </strong>

              <div
                className="muted"
                style={{
                  fontSize: '11px',
                  marginTop: '4px',
                }}
              >
                {efetivoAmanhaInformado
                  ? 'Planejamento informado'
                  : 'Efetivo ainda não informado'}
              </div>
            </div>

            {!efetivoAmanhaInformado && (
              <BotaoPequeno
                href="/efetivo"
                texto="Informar efetivo"
              />
            )}
          </div>

          {!efetivoAmanhaInformado && (
            <p
              className="muted"
              style={{
                fontSize: '11px',
                margin: '10px 0 0',
              }}
            >
              Informar o planejamento para
              permitir o saque dos gêneros
              antes das 15:00 do dia anterior.
            </p>
          )}

          {efetivoAmanhaInformado && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(3, minmax(0, 1fr))',
                gap: '6px',
                marginTop: '12px',
              }}
            >
              {[
                {
                  nome: 'Refeições',
                  valor:
                    arranchamentosAmanha.length,
                },
                {
                  nome: 'Previsto',
                  valor:
                    totalPrevistoAmanha,
                },
                {
                  nome: 'Planejado',
                  valor:
                    totalPlanejamentoAmanha,
                },
              ].map((item) => (
                <div
                  key={item.nome}
                  style={{
                    textAlign: 'center',
                    padding: '8px 4px',
                    background: '#102018',
                    border:
                      '1px solid #284334',
                    borderRadius: '8px',
                  }}
                >
                  <div
                    className="muted"
                    style={{
                      fontSize: '10px',
                    }}
                  >
                    {item.nome}
                  </div>

                  <strong
                    style={{
                      fontSize: '16px',
                    }}
                  >
                    {item.valor}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ALERTAS DE ESTOQUE */}

      {podeVerEstoque && (
        <>
          <h2
            style={{
              fontSize: '16px',
              margin: '18px 0 10px',
            }}
          >
            Alertas de estoque — QS e QR
          </h2>

          <PainelAlerta
            titulo="Prestes a acabar"
            descricao="Saldo abaixo do estoque mínimo"
            icone="⚠"
            cor="#eab308"
            itens={prestesAcabar}
          />

          <PainelAlerta
            titulo="Estoque zerado"
            descricao="Gêneros ativos sem saldo"
            icone="○"
            cor="#f87171"
            itens={zerados}
          />

          <PainelAlerta
            titulo="Gêneros a vencer"
            descricao="Lotes com validade em até 30 dias"
            icone="⌛"
            cor="#fb923c"
            itens={aVencer}
          />

          <PainelAlerta
            titulo="Gêneros vencidos"
            descricao="Lotes vencidos com saldo existente"
            icone="!"
            cor="#ef4444"
            itens={vencidos}
          />
        </>
      )}

      {/* CARDÁPIO SEMANAL */}

      {exibirLembreteCardapio && (
        <section
          className="card"
          style={estiloCard('#3b82f6')}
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
              }}
            >
              <strong
                style={{
                  fontSize: '15px',
                }}
              >
                📅 Cardápio semanal
              </strong>

              <div
                className="muted"
                style={{
                  fontSize: '11px',
                  marginTop: '4px',
                }}
              >
                Hoje é sexta-feira.
                Cadastre o cardápio da
                próxima semana.
              </div>
            </div>

            <BotaoPequeno
              href="/cardapio"
              texto="Cardápio"
            />
          </div>
        </section>
      )}

      {/* LEMBRETE QDAA */}

      {exibirLembreteQDAA && (
        <section
          className="card"
          style={estiloCard('#3b82f6')}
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
              }}
            >
              <strong
                style={{
                  fontSize: '15px',
                }}
              >
                📋 Lembrete QDAA
              </strong>

              <div
                className="muted"
                style={{
                  fontSize: '11px',
                  marginTop: '4px',
                }}
              >
                {diaDoMes === 25
                  ? 'O QDAA deve ser realizado hoje.'
                  : `Prazo: dia 25. Faltam ${diasParaQDAA} dia(s).`}
              </div>
            </div>

            <BotaoPequeno
              href="/qdaa"
              texto="Acessar QDAA"
            />
          </div>
        </section>
      )}

      {/* SITUAÇÃO OPERACIONAL */}

      {semOutrasPendencias && (
        <section
          className="card"
          style={estiloCard('#2b8a57')}
        >
          <strong
            style={{
              color: '#83d5a4',
              fontSize: '14px',
            }}
          >
            ✓ Nenhuma outra pendência
            operacional.
          </strong>
        </section>
      )}

      {/* REDUZIR BOTÕES DA CONFERÊNCIA FLV */}

      <style>{`
        .flv-compacto button,
        .flv-compacto .btn,
        .flv-compacto .linkbtn {
          width: auto !important;
          min-width: 0 !important;
          min-height: 34px !important;
          padding: 6px 12px !important;
          font-size: 12px !important;
          line-height: 1.4 !important;
          border-radius: 8px !important;
        }

        details > summary::-webkit-details-marker {
          display: none;
        }
      `}</style>

      <NavegacaoInferior />
    </main>
  );
}
