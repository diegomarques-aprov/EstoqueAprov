import Link from 'next/link';
import packageJson from '@/package.json';
import ManualEstoqueAprov from '@/components/ManualEstoqueAprov';

export default function SobrePage() {
  return (
    <main
      style={{
        minHeight: '100dvh',
        maxWidth: '100%',
        margin: 0,
        padding:
          'calc(34px + env(safe-area-inset-top)) 18px calc(34px + env(safe-area-inset-bottom))',
        background:
          'linear-gradient(160deg, #ead8b5 0%, #d5bc8c 48%, #b89561 100%)',
        color: '#20352a',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '720px',
          margin: '0 auto',
        }}
      >
        {/* CABEÇALHO */}

        <header
          style={{
            textAlign: 'center',
            marginBottom: '28px',
          }}
        >
          <img
            src="/icon-192.png"
            alt="Estoque Aprov"
            width={100}
            height={100}
            style={{
              width: '100px',
              height: '100px',
              objectFit: 'cover',
              borderRadius: '24px',
              border: '2px solid rgba(73, 48, 27, .35)',
              boxShadow:
                '0 8px 22px rgba(66, 43, 23, .25)',
            }}
          />

          <h1
            style={{
              margin: '16px 0 4px',
              fontSize: '30px',
              lineHeight: 1.05,
              color: '#173b2a',
              letterSpacing: '-0.5px',
            }}
          >
            Estoque Aprov
          </h1>

          <div
            style={{
              fontSize: '13px',
              fontWeight: 800,
              color: '#79562f',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
            }}
          >
            Sistema de Gestão do Aprovisionamento
          </div>

          <p
            style={{
              maxWidth: '620px',
              margin: '18px auto 0',
              padding: '0 8px',
              fontSize: '14px',
              lineHeight: 1.65,
              fontStyle: 'italic',
              fontWeight: 600,
              color: '#4f3a25',
              textAlign: 'center',
            }}
          >
            “Sem o aprovisionamento correto, a bravura
            dos soldados perde a força; a logística é a
            verdadeira espinha dorsal que sustenta a
            vitória no campo de batalha.”
          </p>
        </header>

        {/* APRESENTAÇÃO */}

        <section
          style={{
            padding: '22px',
            marginBottom: '16px',
            borderRadius: '20px',
            background: 'rgba(255, 250, 238, .72)',
            border: '1px solid rgba(92, 62, 32, .18)',
            boxShadow:
              '0 8px 24px rgba(73, 48, 27, .12)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '12px',
            }}
          >
            <span style={{ fontSize: '24px' }}>
              ◈
            </span>

            <h2
              style={{
                margin: 0,
                color: '#173b2a',
                fontSize: '20px',
              }}
            >
              Sobre o projeto
            </h2>
          </div>

          <p
            style={{
              margin: 0,
              fontSize: '15px',
              lineHeight: 1.7,
              color: '#3f392f',
              textAlign: 'justify',
              textIndent: '1.8em',
            }}
          >
            O <strong>Estoque Aprov</strong> é um
            sistema desenvolvido para apoiar as
            atividades do Serviço de
            Aprovisionamento, reunindo em um único
            ambiente as principais rotinas de
            controle, acompanhamento e gestão dos
            gêneros alimentícios.
          </p>

          <p
            style={{
              margin: '14px 0 0',
              fontSize: '15px',
              lineHeight: 1.7,
              color: '#3f392f',
              textAlign: 'justify',
              textIndent: '1.8em',
            }}
          >
            O projeto nasceu a partir das
            necessidades práticas do
            Aprovisionamento, buscando tornar os
            procedimentos mais simples, seguros,
            organizados e rastreáveis, além de
            facilitar a consulta das informações
            necessárias à tomada de decisão.
          </p>
        </section>

        {/* RECURSOS DO SISTEMA */}

        <section
          style={{
            padding: '22px',
            marginBottom: '16px',
            borderRadius: '20px',
            background: 'rgba(255, 250, 238, .72)',
            border: '1px solid rgba(92, 62, 32, .18)',
            boxShadow:
              '0 8px 24px rgba(73, 48, 27, .12)',
          }}
        >
          <h2
            style={{
              margin: '0 0 16px',
              color: '#173b2a',
              fontSize: '20px',
            }}
          >
            O que o sistema integra
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(min(115px, 100%), 1fr))',
              gap: '8px',
            }}
          >
            {[
              ['📦', 'Estoque QS e QR'],
              ['↓', 'Recebimentos'],
              ['↑', 'Saídas de gêneros'],
              ['↺', 'Devoluções e ajustes'],
              ['🥬', 'Conferência diária FLV'],
              ['⚠', 'Painel de Avisos'],
              ['📅', 'Cardápio semanal'],
              ['👥', 'Efetivo alimentado'],
              ['✓', 'Fechamento Diário'],
              ['📊', 'Relatórios gerenciais'],
              ['📋', 'QDAA mensal'],
              ['🚚', 'Ressuprimento QS'],
              ['◷', 'Consulta de validade'],
              ['▤', 'Consolidação bimestral QS'],
              ['↓', 'Exportação Excel e PDF'],
            ].map(([icone, texto]) => (
              <div
                key={texto}
                style={{
                  minHeight: '64px',
                  padding: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '6px',
                  borderRadius: '12px',
                  background:
                    'rgba(55, 86, 61, .09)',
                  border:
                    '1px solid rgba(55, 86, 61, .14)',
                  color: '#294735',
                  fontSize: '14px',
                  fontWeight: 800,
                  lineHeight: 1.3,
                  overflowWrap: 'anywhere',
                }}
              >
                <span style={{ fontSize: '20px' }}>
                  {icone}
                </span>

                <span>{texto}</span>
              </div>
            ))}
          </div>
        </section>

        {/* GESTÃO E RASTREABILIDADE */}

        <section
          style={{
            padding: '22px',
            marginBottom: '16px',
            borderRadius: '20px',
            background: '#294735',
            color: '#f8edd8',
            boxShadow:
              '0 8px 24px rgba(38, 57, 44, .22)',
          }}
        >
          <h2
            style={{
              margin: '0 0 14px',
              fontSize: '20px',
              color: '#f4d79d',
            }}
          >
            Gestão e rastreabilidade
          </h2>

          <p
            style={{
              margin: 0,
              fontSize: '15px',
              lineHeight: 1.7,
              color: '#f5ead6',
              textAlign: 'justify',
              textIndent: '1.8em',
            }}
          >
            O Estoque Aprov foi estruturado para
            preservar o histórico das movimentações,
            apoiar o controle por origem, lote e
            validade, aplicar o princípio PVPS e
            oferecer informações claras sobre
            saldos, consumo e necessidades de
            ressuprimento.
          </p>

          <p
            style={{
              margin: '14px 0 0',
              fontSize: '15px',
              lineHeight: 1.7,
              color: '#f5ead6',
              textAlign: 'justify',
              textIndent: '1.8em',
            }}
          >
            A consulta de estoque apresenta os
            saldos consolidados por gênero,
            separados entre QS e QR, incluindo
            os gêneros cadastrados sem saldo.
            Os recebimentos, saídas, devoluções
            e ajustes atualizam as respectivas
            quantidades, preservando o histórico
            das movimentações.
          </p>

          <p
            style={{
              margin: '14px 0 0',
              fontSize: '15px',
              lineHeight: 1.7,
              color: '#f5ead6',
              textAlign: 'justify',
              textIndent: '1.8em',
            }}
          >
            O Painel de Avisos auxilia no
            acompanhamento dos gêneros abaixo
            do estoque mínimo, estoques zerados,
            lotes próximos do vencimento e
            lotes vencidos, além das pendências
            operacionais e dos lembretes
            relacionados ao Aprovisionamento.
          </p>

          <p
            style={{
              margin: '14px 0 0',
              fontSize: '15px',
              lineHeight: 1.7,
              color: '#f5ead6',
              textAlign: 'justify',
              textIndent: '1.8em',
            }}
          >
            O planejamento de Ressuprimento QS
            considera o ciclo normal bimestral,
            mantendo também a possibilidade de
            registrar necessidades complementares
            extraordinárias sem alterar o
            planejamento original.
          </p>

          <p
            style={{
              margin: '14px 0 0',
              fontSize: '15px',
              lineHeight: 1.7,
              color: '#f5ead6',
              textAlign: 'justify',
              textIndent: '1.8em',
            }}
          >
            O módulo de Apoio ao QDAA permite
            consolidar as movimentações dos gêneros
            QS em consultas mensais ou de dois meses
            consecutivos, apresentando estoque
            inicial, recebimentos, devoluções,
            consumo, perdas, ajustes e estoque
            final calculado.
          </p>

          <p
            style={{
              margin: '14px 0 0',
              fontSize: '15px',
              lineHeight: 1.7,
              color: '#f5ead6',
              textAlign: 'justify',
              textIndent: '1.8em',
            }}
          >
            As informações podem ser consultadas
            individualmente ou em tabela consolidada,
            com exportação em Excel, PDF e impressão.
            A consulta bimestral auxilia o planejamento
            do ressuprimento, sem alterar a
            periodicidade mensal do QDAA.
          </p>
        </section>

        {/* IDENTIFICAÇÃO DO DESENVOLVEDOR */}

        <section
          style={{
            padding: '22px',
            marginBottom: '16px',
            borderRadius: '20px',
            textAlign: 'center',
            background: 'rgba(255, 250, 238, .78)',
            border: '1px solid rgba(92, 62, 32, .18)',
            boxShadow:
              '0 8px 24px rgba(73, 48, 27, .12)',
          }}
        >
          <div
            style={{
              marginBottom: '7px',
              color: '#79562f',
              fontSize: '12px',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '1.4px',
            }}
          >
            Idealização e desenvolvimento
          </div>

          <div
            style={{
              fontSize: '21px',
              fontWeight: 900,
              color: '#173b2a',
            }}
          >
            1º Sgt Diego Marques
          </div>

          <div
            style={{
              marginTop: '5px',
              fontSize: '14px',
              fontWeight: 700,
              color: '#4e493e',
            }}
          >
            Adjunto do Aprovisionamento
          </div>

          <div
            style={{
              width: '48px',
              height: '2px',
              margin: '17px auto',
              borderRadius: '999px',
              background: '#a7793d',
            }}
          />

          <div
            style={{
              fontSize: '14px',
              lineHeight: 1.6,
              color: '#4e493e',
            }}
          >
            <strong>
              18ª Brigada de Infantaria de Pantanal
            </strong>
            <br />
            Serviço de Aprovisionamento
            <br />
            Corumbá-MS · 2026
          </div>
        </section>

        {/* NOVIDADES DA VERSÃO 1.9.1 */}

        <section
          style={{
            padding: '20px',
            marginBottom: '16px',
            borderRadius: '20px',
            background: 'rgba(255, 250, 238, .78)',
            border: '1px solid rgba(92, 62, 32, .18)',
            boxShadow:
              '0 8px 24px rgba(73, 48, 27, .12)',
          }}
        >
          <h2
            style={{
              margin: '0 0 6px',
              color: '#173b2a',
              fontSize: '20px',
            }}
          >
            Novidades da atualização
          </h2>

          <p
            style={{
              margin: '0 0 14px',
              fontSize: '14px',
              lineHeight: 1.5,
              color: '#79562f',
              fontWeight: 600,
            }}
          >
            Versão 1.9.1 — 26/12/2026
          </p>

          {[
            {
              titulo: 'Apoio ao QDAA aprimorado',
              descricao:
                'Consolidação mensal ou de dois meses consecutivos dos gêneros QS, incluindo todos os gêneros cadastrados, mesmo sem saldo ou movimentação.',
            },
            {
              titulo: 'Relatório consolidado por gênero',
              descricao:
                'Apresentação das informações de estoque inicial, saldos iniciais lançados, recebimentos, devoluções, consumo, perdas, ajustes e estoque final em uma única tabela.',
            },
            {
              titulo: 'Exportação do QDAA em Excel',
              descricao:
                'Geração de planilha XLSX com uma aba para a relação dos gêneros QS e outra para os totais separados por unidade de medida.',
            },
            {
              titulo: 'Exportação do QDAA em PDF',
              descricao:
                'Geração de documento paginado em formato A4 paisagem para conferência, arquivamento e apoio à elaboração do QDAA.',
            },
            {
              titulo: 'Impressão do relatório',
              descricao:
                'Possibilidade de imprimir a relação consolidada de todos os gêneros QS do período selecionado.',
            },
            {
              titulo: 'Filtros de consulta',
              descricao:
                'Busca por nome do gênero, seleção de itens com ou sem movimentação e identificação de gêneros com saldo final zerado.',
            },
            {
              titulo: 'Consulta individual de gêneros QS',
              descricao:
                'Visualização detalhada das movimentações e do estoque físico atual de cada gênero, mediante botão de consulta.',
            },
            {
              titulo: 'Recebimento simplificado',
              descricao:
                'Inclusão de novos itens na parte superior da relação de recebimento, facilitando os lançamentos consecutivos e reduzindo a necessidade de rolagem da tela.',
            },
            {
              titulo: 'Consulta de datas de validade',
              descricao:
                'Facilidade para consultar as informações de validade dos gêneros e acompanhar os respectivos lotes.',
            },
            {
              titulo: 'Melhorias para dispositivos móveis',
              descricao:
                'Botões compactos, filtros organizados e opções de visualização individual ou consolidada, facilitando a utilização pelo celular.',
            },
          ].map((item, indice, lista) => (
            <div
              key={item.titulo}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '10px 0',
                borderBottom:
                  indice < lista.length - 1
                    ? '1px solid rgba(92, 62, 32, .15)'
                    : 'none',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  color: '#294735',
                  fontSize: '17px',
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                ✓
              </span>

              <div style={{ minWidth: 0 }}>
                <strong
                  style={{
                    display: 'block',
                    color: '#173b2a',
                    fontSize: '15px',
                    lineHeight: 1.4,
                  }}
                >
                  {item.titulo}
                </strong>

                <p
                  style={{
                    margin: '4px 0 0',
                    fontSize: '14px',
                    lineHeight: 1.5,
                    color: '#4e493e',
                  }}
                >
                  {item.descricao}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* MELHORIAS ANTERIORES */}

        <section
          style={{
            padding: '20px',
            marginBottom: '16px',
            borderRadius: '20px',
            background: 'rgba(255, 250, 238, .78)',
            border: '1px solid rgba(92, 62, 32, .18)',
            boxShadow:
              '0 8px 24px rgba(73, 48, 27, .12)',
          }}
        >
          <h2
            style={{
              margin: '0 0 6px',
              color: '#173b2a',
              fontSize: '20px',
            }}
          >
            Melhorias anteriores
          </h2>

          <p
            style={{
              margin: '0 0 14px',
              fontSize: '14px',
              lineHeight: 1.5,
              color: '#79562f',
              fontWeight: 600,
            }}
          >
            Evolução da gestão, organização e
            utilização do sistema.
          </p>

          {[
            {
              titulo: 'Estoque consolidado',
              descricao:
                'Consulta do saldo total de cada gênero, sem repetição das entradas realizadas.',
            },
            {
              titulo: 'Painel de Avisos',
              descricao:
                'Alertas organizados por tipo de ocorrência, com separação entre QS e QR.',
            },
            {
              titulo: 'Controle de validade',
              descricao:
                'Identificação dos lotes a vencer em até 30 dias e dos lotes vencidos que ainda possuem saldo.',
            },
            {
              titulo: 'Conferência diária FLV',
              descricao:
                'Registro da conferência, identificação do responsável e observações sobre conservação e prioridade de consumo.',
            },
            {
              titulo: 'Devoluções e ajustes',
              descricao:
                'Melhorias na seleção dos gêneros e na apresentação das quantidades disponíveis.',
            },
            {
              titulo: 'Visualização pelo celular',
              descricao:
                'Letras mais legíveis, botões compactos, redução de informações repetitivas e abertura das relações pelos respectivos botões.',
            },
            {
              titulo: 'Navegação simplificada',
              descricao:
                'Melhor organização das telas e padronização dos botões de navegação.',
            },
          ].map((item, indice, lista) => (
            <div
              key={item.titulo}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '10px 0',
                borderBottom:
                  indice < lista.length - 1
                    ? '1px solid rgba(92, 62, 32, .15)'
                    : 'none',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  color: '#294735',
                  fontSize: '17px',
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                ✓
              </span>

              <div style={{ minWidth: 0 }}>
                <strong
                  style={{
                    display: 'block',
                    color: '#173b2a',
                    fontSize: '15px',
                    lineHeight: 1.4,
                  }}
                >
                  {item.titulo}
                </strong>

                <p
                  style={{
                    margin: '4px 0 0',
                    fontSize: '14px',
                    lineHeight: 1.5,
                    color: '#4e493e',
                  }}
                >
                  {item.descricao}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* MANUAL DE UTILIZAÇÃO */}

        <ManualEstoqueAprov />

        {/* VERSÃO DO SISTEMA */}

        <section
          style={{
            padding: '18px',
            marginBottom: '24px',
            borderRadius: '18px',
            textAlign: 'center',
            background: 'rgba(86, 57, 29, .14)',
            border: '1px solid rgba(86, 57, 29, .18)',
          }}
        >
          <div
            style={{
              color: '#654724',
              fontSize: '12px',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '1.2px',
            }}
          >
            Versão do sistema
          </div>

          <div
            style={{
              marginTop: '5px',
              color: '#173b2a',
              fontSize: '20px',
              fontWeight: 900,
            }}
          >
            Estoque Aprov · {packageJson.version}
          </div>
        </section>

        {/* NAVEGAÇÃO */}

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Link
            href="/inicio"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '44px',
              padding: '8px 14px',
              borderRadius: '9px',
              background: '#5d3f25',
              border: '1px solid #765535',
              color: '#fff7e8',
              fontSize: '14px',
              fontWeight: 800,
              textDecoration: 'none',
              boxShadow:
                '0 5px 14px rgba(73, 48, 27, .18)',
            }}
          >
            ← Voltar ao Início
          </Link>
        </div>

        {/* RODAPÉ */}

        <footer
          style={{
            marginTop: '26px',
            textAlign: 'center',
            color: '#654724',
            fontSize: '12px',
            lineHeight: 1.6,
            fontWeight: 700,
          }}
        >
          <div>
            Estoque Aprov · Serviço de
            Aprovisionamento
          </div>

          <div>
            © 2026 — Todos os Direitos Reservados
          </div>
        </footer>
      </div>
    </main>
  );
}
