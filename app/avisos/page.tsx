
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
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

function formatarQuantidade(valor: number) {
  return Number(valor).toLocaleString('pt-BR', {
    maximumFractionDigits: 3,
  });
}

function dataBR(data: string) {
  const [ano, mes, dia] = data.slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

function hojeLocalUTC() {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Campo_Grande',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const ano = Number(
    partes.find((p) => p.type === 'year')?.value
  );

  const mes = Number(
    partes.find((p) => p.type === 'month')?.value
  );

  const dia = Number(
    partes.find((p) => p.type === 'day')?.value
  );

  return new Date(Date.UTC(ano, mes - 1, dia));
}

function textoValidade(dias: number) {
  if (dias === 0) return 'Vence hoje';
  if (dias === 1) return 'Vence amanhã';
  if (dias > 1) return `Vence em ${dias} dias`;
  if (dias === -1) return 'Vencido há 1 dia';

  return `Vencido há ${Math.abs(dias)} dias`;
}

/* BOTÃO COMPACTO */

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
      className="av-botao av-botao-acao"
    >
      {texto}
    </Link>
  );
}

/* QUADRO COMPACTO */

function Quadro({
  cor,
  children,
}: {
  cor: string;
  children: ReactNode;
}) {
  return (
    <section
      className="av-quadro"
      style={{
        borderColor: `${cor}55`,
        background: `${cor}06`,
      }}
    >
      {children}
    </section>
  );
}

/* QUADRO RECOLHÍVEL */

function QuadroRecolhivel({
  titulo,
  descricao,
  icone,
  cor,
  quantidade,
  children,
}: {
  titulo: string;
  descricao?: string;
  icone?: string;
  cor: string;
  quantidade?: number;
  children: ReactNode;
}) {
  const corAtiva =
    quantidade === 0 ? '#a9b9af' : cor;

  return (
    <section
      className="av-quadro av-recolhivel"
      style={{
        borderColor: `${corAtiva}55`,
        background: `${corAtiva}06`,
      }}
    >
      <div className="av-cabecalho-recolhivel">
        <div className="av-identificacao">
          {icone && (
            <span
              className="av-icone"
              style={{ color: corAtiva }}
              aria-hidden="true"
            >
              {icone}
            </span>
          )}

          <div className="av-textos">
            <h2 className="av-titulo">
              {titulo}
            </h2>

            {descricao && (
              <p className="av-descricao">
                {descricao}
              </p>
            )}
          </div>
        </div>

        {quantidade !== undefined && (
          <strong
            className="av-contador"
            style={{ color: corAtiva }}
          >
            {quantidade}
          </strong>
        )}
      </div>

      <details className="av-detalhes">
        <summary
          className="av-botao av-botao-ver"
          style={{
            color: corAtiva,
            borderColor: `${corAtiva}88`,
          }}
          aria-label={`Abrir ou fechar ${titulo}`}
        >
          <span className="av-texto-ver">
            Ver ▾
          </span>

          <span className="av-texto-fechar">
            Fechar ▴
          </span>
        </summary>

        <div className="av-conteudo">
          {children}
        </div>
      </details>
    </section>
  );
}

/* ALERTAS SEPARADOS POR QS E QR */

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
  const itensQS = itens
    .filter((item) => item.classe === 'QS')
    .sort((a, b) =>
      a.nome.localeCompare(b.nome, 'pt-BR')
    );

  const itensQR = itens
    .filter((item) => item.classe === 'QR')
    .sort((a, b) =>
      a.nome.localeCompare(b.nome, 'pt-BR')
    );

  const grupos = [
    {
      classe: 'QS',
      itens: itensQS,
      cor: '#93c5fd',
      fundo: 'rgba(59,130,246,.10)',
      borda: 'rgba(59,130,246,.35)',
    },
    {
      classe: 'QR',
      itens: itensQR,
      cor: '#86efac',
      fundo: 'rgba(43,138,87,.12)',
      borda: 'rgba(43,138,87,.35)',
    },
  ];

  return (
    <QuadroRecolhivel
      titulo={titulo}
      descricao={descricao}
      icone={icone}
      cor={cor}
      quantidade={itens.length}
    >
      {itens.length === 0 ? (
        <p className="av-descricao">
          Nenhuma ocorrência.
        </p>
      ) : (
        <>
          {grupos.map((grupo) => (
            <div
              key={grupo.classe}
              className="av-grupo-classe"
            >
              <div
                className="av-cabecalho-classe"
                style={{
                  color: grupo.cor,
                  background: grupo.fundo,
                  borderColor: grupo.borda,
                }}
              >
                <strong>
                  {grupo.classe}
                </strong>

                <span>
                  {grupo.itens.length}{' '}
                  {grupo.itens.length === 1
                    ? 'ocorrência'
                    : 'ocorrências'}
                </span>
              </div>

              {grupo.itens.length === 0 && (
                <p
                  className="av-descricao"
                  style={{ padding: '5px 2px' }}
                >
                  Nenhuma ocorrência.
                </p>
              )}

              {grupo.itens.map((item) => (
                <article
                  key={item.id}
                  className="av-item"
                >
                  <div className="av-linha">
                    <div className="av-nome-genero">
                      <strong>
                        {item.nome}
                      </strong>
                    </div>

                    <strong
                      className="av-quantidade"
                      style={{ color: cor }}
                    >
                      {formatarQuantidade(
                        item.quantidade
                      )}{' '}
                      {item.unidade}
                    </strong>
                  </div>

                  {item.minimo !== undefined && (
                    <p className="av-info-item">
                      Estoque mínimo:{' '}
                      {formatarQuantidade(
                        item.minimo
                      )}{' '}
                      {item.unidade}
                    </p>
                  )}

                  {item.lote && (
                    <p className="av-info-item">
                      Lote: {item.lote}
                    </p>
                  )}

                  {item.validade && (
                    <p className="av-info-item">
                      Validade:{' '}
                      {dataBR(item.validade)}
                    </p>
                  )}

                  {item.diasRestantes !== undefined && (
                    <p
                      className="av-info-item"
                      style={{
                        color: cor,
                        fontWeight: 600,
                      }}
                    >
                      {textoValidade(
                        item.diasRestantes
                      )}
                    </p>
                  )}

                  {item.locais &&
                    item.locais.length > 0 && (
                      <p className="av-info-item">
                        Local:{' '}
                        {item.locais.join(' · ')}
                      </p>
                    )}

                  {item.situacao === 'INATIVO' && (
                    <p className="av-info-item">
                      Gênero inativo
                    </p>
                  )}
                </article>
              ))}
            </div>
          ))}
        </>
      )}
    </QuadroRecolhivel>
  );
}

/* PÁGINA PRINCIPAL */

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
    inicioAmanha.getTime() + 86400000 - 1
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

  const mapaLotes = new Map<string, Alerta>();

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
      const saldo = Number(estoque.quantidade);

      if (saldo <= 0) {
        continue;
      }

      const lote = estoque.lote;

      if (!lote || !lote.validade) {
        continue;
      }

      const validade = new Date(lote.validade);

      const diaValidade = Date.UTC(
        validade.getUTCFullYear(),
        validade.getUTCMonth(),
        validade.getUTCDate()
      );

      const diasRestantes = Math.round(
        (diaValidade - hoje.getTime()) / 86400000
      );

      if (diasRestantes > 30) {
        continue;
      }

      const existente = mapaLotes.get(lote.id);

      if (existente) {
        existente.quantidade =
          Math.round(
            (existente.quantidade + saldo) * 1000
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
          locais: [estoque.local.nome],
        });
      }
    }
  }

  const lotes = Array.from(mapaLotes.values());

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
      a.nome.localeCompare(b.nome, 'pt-BR')
  );

  zerados.sort(
    (a, b) =>
      a.nome.localeCompare(b.nome, 'pt-BR')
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

  const diaDaSemana = hoje.getUTCDay();
  const diaDoMes = hoje.getUTCDate();

  const exibirLembreteCardapio =
    administrador && diaDaSemana === 5;

  const exibirLembreteQDAA =
    administrador &&
    diaDoMes >= 23 &&
    diaDoMes <= 25;

  const diasParaQDAA = 25 - diaDoMes;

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
    <main className="avisos-pagina">
      <Link
        href="/inicio"
        className="back"
      >
        ← Início
      </Link>

      <header className="av-header">
        <h1>Painel de Avisos</h1>

        <p className="av-descricao">
          Alertas e pendências operacionais.
        </p>
      </header>

      {/* CONFERÊNCIA FLV */}

      {podeVerEstoque && (
        <QuadroRecolhivel
          titulo="Conferência diária FLV"
          icone="🥒"
          cor="#eab308"
        >
          <div className="flv-compacto">
            <ConferenciaFLVClient />
          </div>
        </QuadroRecolhivel>
      )}

      {/* FECHAMENTOS PENDENTES */}

      {podeVerEfetivo &&
        diasPendentes.length > 0 && (
          <QuadroRecolhivel
            titulo="Fechamento pendente"
            descricao="Regularize os dias anteriores."
            icone="⚠"
            cor="#ef4444"
            quantidade={diasPendentes.length}
          >
            {diasPendentes.map((pendencia) => (
              <div
                key={pendencia.data}
                className="av-item"
              >
                <div className="av-linha av-flex-wrap">
                  <div>
                    <strong>
                      {dataBR(pendencia.data)}
                    </strong>

                    <p className="av-descricao">
                      {pendencia.quantidadeRefeicoes}{' '}
                      refeição(ões)
                    </p>
                  </div>

                  <BotaoPequeno
                    href={
                      `/efetivo/fechamento?data=${pendencia.data}`
                    }
                    texto="Realizar fechamento"
                  />
                </div>
              </div>
            ))}
          </QuadroRecolhivel>
        )}

      {/* EFETIVO DE AMANHÃ */}

      {podeVerEfetivo && (
        <Quadro
          cor={
            efetivoAmanhaInformado
              ? '#2b8a57'
              : '#eab308'
          }
        >
          <div className="av-linha av-flex-wrap">
            <div className="av-textos">
              <h2 className="av-titulo">
                {efetivoAmanhaInformado
                  ? '✓'
                  : '⚠'}{' '}
                Efetivo de amanhã
              </h2>

              <p className="av-descricao">
                {efetivoAmanhaInformado
                  ? 'Planejamento informado'
                  : 'Ainda não informado'}
              </p>
            </div>

            {!efetivoAmanhaInformado && (
              <BotaoPequeno
                href="/efetivo"
                texto="Informar efetivo"
              />
            )}
          </div>

          {!efetivoAmanhaInformado && (
            <p className="av-nota">
              Informar o planejamento para
              permitir o saque dos gêneros
              antes das 15:00 do dia anterior.
            </p>
          )}

          {efetivoAmanhaInformado && (
            <div className="av-resumo-efetivo">
              {[
                {
                  nome: 'Refeições',
                  valor: arranchamentosAmanha.length,
                },
                {
                  nome: 'Previsto',
                  valor: totalPrevistoAmanha,
                },
                {
                  nome: 'Planejado',
                  valor: totalPlanejamentoAmanha,
                },
              ].map((item) => (
                <div key={item.nome}>
                  <span>{item.nome}</span>
                  <strong>{item.valor}</strong>
                </div>
              ))}
            </div>
          )}
        </Quadro>
      )}

      {/* ALERTAS DE ESTOQUE */}

      {podeVerEstoque && (
        <>
          <h2 className="av-titulo-secao">
            Alertas de estoque — QS e QR
          </h2>

          <PainelAlerta
            titulo="Prestes a acabar"
            descricao="Abaixo do estoque mínimo"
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
            descricao="Validade em até 30 dias"
            icone="⌛"
            cor="#fb923c"
            itens={aVencer}
          />

          <PainelAlerta
            titulo="Gêneros vencidos"
            descricao="Lotes vencidos com saldo"
            icone="!"
            cor="#ef4444"
            itens={vencidos}
          />
        </>
      )}

      {/* CARDÁPIO SEMANAL */}

      {exibirLembreteCardapio && (
        <Quadro cor="#3b82f6">
          <div className="av-linha av-flex-wrap">
            <div className="av-textos">
              <h2 className="av-titulo">
                📅 Cardápio semanal
              </h2>

              <p className="av-descricao">
                Hoje é sexta-feira.
                Cadastre o cardápio da
                próxima semana.
              </p>
            </div>

            <BotaoPequeno
              href="/cardapio"
              texto="Cardápio"
            />
          </div>
        </Quadro>
      )}

      {/* QDAA */}

      {exibirLembreteQDAA && (
        <Quadro cor="#3b82f6">
          <div className="av-linha av-flex-wrap">
            <div className="av-textos">
              <h2 className="av-titulo">
                📋 Lembrete QDAA
              </h2>

              <p className="av-descricao">
                {diaDoMes === 25
                  ? 'O QDAA deve ser realizado hoje.'
                  : `Prazo: dia 25. Faltam ${diasParaQDAA} dia(s).`}
              </p>
            </div>

            <BotaoPequeno
              href="/qdaa"
              texto="Acessar QDAA"
            />
          </div>
        </Quadro>
      )}

      {/* SITUAÇÃO OPERACIONAL */}

      {semOutrasPendencias && (
        <Quadro cor="#2b8a57">
          <strong
            style={{
              color: '#83d5a4',
              fontSize: '15px',
            }}
          >
            ✓ Nenhuma outra pendência
            operacional.
          </strong>
        </Quadro>
      )}

      <NavegacaoInferior />

      {/* ESTILOS DO PAINEL */}

      <style>{`
        .avisos-pagina {
          font-size: 15px;
          line-height: 1.45;
        }

        .avisos-pagina .av-header {
          margin: 16px 0;
        }

        .avisos-pagina .av-header h1 {
          font-size: 28px;
          line-height: 1.2;
          margin: 0 0 5px;
        }

        .avisos-pagina .av-quadro {
          box-sizing: border-box;
          width: 100%;
          border: 1px solid #284334;
          border-radius: 10px;
          padding: 10px 12px;
          margin: 0 0 8px;
          min-width: 0;
        }

        .avisos-pagina .av-recolhivel {
          position: relative;
        }

        .avisos-pagina .av-cabecalho-recolhivel {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding-right: 94px;
          min-height: 44px;
          box-sizing: border-box;
        }

        .avisos-pagina .av-identificacao {
          display: flex;
          align-items: flex-start;
          gap: 7px;
          flex: 1;
          min-width: 0;
        }

        .avisos-pagina .av-textos {
          flex: 1;
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .avisos-pagina .av-icone {
          font-size: 17px;
          flex-shrink: 0;
          line-height: 1.4;
        }

        .avisos-pagina .av-titulo {
          font-size: 17px;
          line-height: 1.3;
          font-weight: 700;
          margin: 0;
          overflow-wrap: anywhere;
        }

        .avisos-pagina .av-descricao {
          color: #b9c9bf;
          font-size: 14px;
          line-height: 1.4;
          margin: 3px 0 0;
          overflow-wrap: anywhere;
        }

        .avisos-pagina .av-contador {
          font-size: 20px;
          font-weight: 700;
          flex-shrink: 0;
          font-variant-numeric: tabular-nums;
        }

        .avisos-pagina .av-botao {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: auto;
          min-width: 0;
          min-height: 44px;
          box-sizing: border-box;
          padding: 6px 10px;
          margin: 0;
          border: 1px solid #355143;
          border-radius: 7px;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.3;
          text-decoration: none;
          cursor: pointer;
          touch-action: manipulation;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .avisos-pagina .av-botao-acao {
          background: #183d2a;
          color: #eef7f1;
        }

        .avisos-pagina .av-botao-ver {
          position: absolute;
          top: 10px;
          right: 12px;
          min-width: 66px;
          background: transparent;
          list-style: none;
        }

        .avisos-pagina summary.av-botao-ver::-webkit-details-marker {
          display: none;
        }

        .avisos-pagina summary.av-botao-ver::marker {
          content: '';
        }

        .avisos-pagina .av-botao:focus-visible {
          outline: 2px solid #a8d9b9;
          outline-offset: 3px;
        }

        .avisos-pagina .av-texto-fechar {
          display: none;
        }

        .avisos-pagina details[open] > summary .av-texto-ver {
          display: none;
        }

        .avisos-pagina details[open] > summary .av-texto-fechar {
          display: inline;
        }

        .avisos-pagina .av-conteudo {
          border-top: 1px solid #284334;
          padding-top: 8px;
          margin-top: 8px;
          font-size: 15px;
          line-height: 1.45;
          overflow-wrap: anywhere;
        }

        .avisos-pagina .av-grupo-classe {
          margin-top: 14px;
        }

        .avisos-pagina .av-grupo-classe:first-child {
          margin-top: 2px;
        }

        .avisos-pagina .av-cabecalho-classe {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 8px 10px;
          border: 1px solid;
          border-radius: 7px;
          margin-bottom: 4px;
        }

        .avisos-pagina .av-cabecalho-classe strong {
          font-size: 17px;
          font-weight: 700;
        }

        .avisos-pagina .av-cabecalho-classe span {
          font-size: 14px;
          font-weight: 600;
        }

        .avisos-pagina .av-item {
          padding: 8px 0;
          border-bottom: 1px solid #23392c;
        }

        .avisos-pagina .av-item:last-child {
          border-bottom: 0;
          padding-bottom: 2px;
        }

        .avisos-pagina .av-linha {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .avisos-pagina .av-flex-wrap {
          flex-wrap: wrap;
        }

        .avisos-pagina .av-nome-genero {
          flex: 1;
          min-width: 0;
          font-size: 15px;
          overflow-wrap: anywhere;
        }

        .avisos-pagina .av-quantidade {
          font-size: 16px;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .avisos-pagina .av-info-item {
          font-size: 14px;
          color: #b9c9bf;
          line-height: 1.4;
          margin: 3px 0 0;
        }

        .avisos-pagina .av-nota {
          font-size: 14px;
          line-height: 1.4;
          color: #b9c9bf;
          margin: 7px 0 0;
        }

        .avisos-pagina .av-titulo-secao {
          font-size: 18px;
          line-height: 1.3;
          margin: 16px 0 9px;
        }

        .avisos-pagina .av-resumo-efetivo {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 6px;
          margin-top: 10px;
          border-top: 1px solid #284334;
          padding-top: 8px;
        }

        .avisos-pagina .av-resumo-efetivo > div {
          text-align: center;
          padding: 4px 2px;
        }

        .avisos-pagina .av-resumo-efetivo span {
          display: block;
          font-size: 13px;
          color: #b9c9bf;
        }

        .avisos-pagina .av-resumo-efetivo strong {
          display: block;
          font-size: 18px;
          margin-top: 2px;
        }

        .avisos-pagina .flv-compacto button,
        .avisos-pagina .flv-compacto .btn,
        .avisos-pagina .flv-compacto .linkbtn {
          width: auto !important;
          min-width: 0 !important;
          min-height: 44px !important;
          padding: 6px 10px !important;
          font-size: 14px !important;
          line-height: 1.4 !important;
          border-radius: 7px !important;
        }

        .avisos-pagina .flv-compacto textarea {
          font-size: 16px !important;
          line-height: 1.45 !important;
          min-height: 72px !important;
          resize: vertical;
          box-sizing: border-box;
        }

        @media (max-width: 600px) {
          .avisos-pagina .av-header h1 {
            font-size: 25px;
          }

          .avisos-pagina .av-quadro {
            padding: 9px 10px;
            margin-bottom: 8px;
          }

          .avisos-pagina .av-botao-ver {
            top: 9px;
            right: 10px;
          }

          .avisos-pagina .av-titulo {
            font-size: 16px;
          }

          .avisos-pagina .av-contador {
            font-size: 19px;
          }

          .avisos-pagina .av-cabecalho-recolhivel {
            gap: 6px;
            padding-right: 94px;
          }

          .avisos-pagina .av-identificacao {
            gap: 5px;
          }

          .avisos-pagina .av-descricao {
            font-size: 14px;
          }

          .avisos-pagina .av-titulo-secao {
            font-size: 17px;
          }
        }
      `}</style>
    </main>
  );
}
