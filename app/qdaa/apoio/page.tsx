'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import NavegacaoInferior from '@/components/NavegacaoInferior';

const meses = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const colunas = [
  {
    chave: 'estoqueInicial',
    titulo: 'Estoque inicial',
    pdf: ['Estoque', 'inicial'],
  },
  {
    chave: 'saldoInicialLancado',
    titulo: 'Saldo inicial lançado',
    pdf: ['Saldo inicial', 'lançado'],
  },
  {
    chave: 'recebimentos',
    titulo: 'Recebimentos',
    pdf: ['Recebimentos'],
  },
  {
    chave: 'devolucoes',
    titulo: 'Devoluções',
    pdf: ['Devoluções'],
  },
  {
    chave: 'consumo',
    titulo: 'Consumo',
    pdf: ['Consumo'],
  },
  {
    chave: 'perdas',
    titulo: 'Perdas',
    pdf: ['Perdas'],
  },
  {
    chave: 'correcoes',
    titulo: 'Ajustes',
    pdf: ['Ajustes'],
  },
  {
    chave: 'estoqueFinalCalculado',
    titulo: 'Estoque final',
    pdf: ['Estoque', 'final'],
  },
] as const;

type Quantidades = Record<
  (typeof colunas)[number]['chave'],
  number
>;

type ItemQDAA = Quantidades & {
  generoId: string;
  genero: string;
  unidade: string;
  estoqueAtual: number;
  movimentacoesNoMes: number;
};

type TotalUnidade = Quantidades & {
  unidade: string;
};

type DadosQDAA = {
  periodo: {
    ano: number;
    mes: number;
    meses: number;
    inicio: string;
    fim: string;
  };

  estatisticas: {
    generosCadastrados: number;
    generosComMovimento: number;
    generosSemMovimento: number;
  };

  itens: ItemQDAA[];
  totaisPorUnidade: TotalUnidade[];
};

function formatarNumero(valor: number) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    maximumFractionDigits: 3,
  });
}

function formatarData(data: string) {
  return data.slice(0, 10).split('-').reverse().join('/');
}

function periodoTexto(dados: DadosQDAA) {
  return (
    formatarData(dados.periodo.inicio) +
    ' a ' +
    formatarData(dados.periodo.fim)
  );
}

function tituloRelatorio(dados: DadosQDAA) {
  return dados.periodo.meses === 2
    ? 'Consolidado bimestral de apoio QS'
    : 'Apoio mensal ao QDAA';
}

function nomeArquivo(dados: DadosQDAA) {
  return (
    'EstoqueAprov-QDAA-' +
    dados.periodo.inicio +
    '-' +
    dados.periodo.fim
  );
}

function normalizar(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function baixarArquivo(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;
  link.download = nome;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 60000);
}

/* ==================================================
   EXPORTAÇÃO EXCEL
================================================== */

async function exportarExcel(dados: DadosQDAA) {
  const { default: ExcelJS } = await import('exceljs');

  const workbook = new ExcelJS.Workbook();

  workbook.creator = 'Estoque Aprov';
  workbook.created = new Date();

  function criarPlanilha(
    nome: string,
    linhas: (string | number)[][]
  ) {
    const planilha = workbook.addWorksheet(nome);

    planilha.columns = [
      { width: 38 },
      { width: 12 },
      ...colunas.map(() => ({ width: 20 })),
    ];

    planilha.mergeCells('A1:J1');

    const titulo = planilha.getCell('A1');

    titulo.value = tituloRelatorio(dados);

    titulo.font = {
      bold: true,
      size: 16,
      color: { argb: 'FFFFFFFF' },
    };

    titulo.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF183D2A' },
    };

    planilha.getRow(1).height = 27;

    planilha.mergeCells('A2:J2');

    planilha.getCell('A2').value =
      'Período: ' + periodoTexto(dados);

    planilha.getCell('A2').font = {
      bold: true,
    };

    const cabecalho = planilha.getRow(3);

    cabecalho.values = [
      'Gênero',
      'Unidade',
      ...colunas.map((coluna) => coluna.titulo),
    ];

    cabecalho.height = 32;

    cabecalho.eachCell((cell) => {
      cell.font = {
        bold: true,
        color: { argb: 'FFFFFFFF' },
      };

      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF315640' },
      };

      cell.alignment = {
        vertical: 'middle',
        horizontal: 'center',
        wrapText: true,
      };
    });

    linhas.forEach((linha, indice) => {
      const row = planilha.addRow(linha);

      row.height = 22;

      row.eachCell((cell, numeroColuna) => {
        cell.alignment = {
          vertical: 'middle',
          horizontal:
            numeroColuna > 2 ? 'right' : 'left',
        };

        if (numeroColuna > 2) {
          cell.numFmt = '#,##0.###';
        }

        if (indice % 2 === 0) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFF0F5F1' },
          };
        }
      });
    });

    planilha.views = [
      {
        state: 'frozen',
        ySplit: 3,
      },
    ];

    if (nome === 'Gêneros QS' && linhas.length > 0) {
      planilha.autoFilter = {
        from: 'A3',
        to: `J${3 + linhas.length}`,
      };
    }

    planilha.pageSetup = {
      orientation: 'landscape',
      paperSize: 9,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      printTitlesRow: '1:3',
    };
  }

  criarPlanilha(
    'Gêneros QS',
    dados.itens.map((item) => [
      item.genero,
      item.unidade,
      ...colunas.map((coluna) => item[coluna.chave]),
    ])
  );

  criarPlanilha(
    'Totais por unidade',
    dados.totaisPorUnidade.map((item) => [
      'Total',
      item.unidade,
      ...colunas.map((coluna) => item[coluna.chave]),
    ])
  );

  const buffer = await workbook.xlsx.writeBuffer();

  const bytes = new Uint8Array(buffer.byteLength);

  bytes.set(new Uint8Array(buffer));

  baixarArquivo(
    new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    nomeArquivo(dados) + '.xlsx'
  );
}

/* ==================================================
   EXPORTAÇÃO PDF
================================================== */

async function exportarPDF(dados: DadosQDAA) {
  const {
    PDFDocument,
    StandardFonts,
    rgb,
  } = await import('pdf-lib');

  const pdf = await PDFDocument.create();

  pdf.setTitle(tituloRelatorio(dados));
  pdf.setAuthor('Estoque Aprov');

  const fonte = await pdf.embedFont(
    StandardFonts.Helvetica
  );

  const negrito = await pdf.embedFont(
    StandardFonts.HelveticaBold
  );

  const verde = rgb(0.09, 0.23, 0.16);
  const preto = rgb(0.1, 0.1, 0.1);
  const branco = rgb(1, 1, 1);
  const cinza = rgb(0.91, 0.94, 0.92);

  const largura = 842;
  const altura = 595;
  const margem = 28;

  const larguras = [
    188, 42, 70, 70, 70,
    70, 70, 60, 64, 82,
  ];

  let pagina = pdf.addPage([largura, altura]);

  let y = 0;

  function textoSeguro(texto: string) {
    return Array.from(texto.normalize('NFC'))
      .map((caractere) => {
        try {
          fonte.encodeText(caractere);
          return caractere;
        } catch {
          return '?';
        }
      })
      .join('');
  }

  function quebrarTexto(
    texto: string,
    limite: number
  ) {
    const linhas: string[] = [];

    let atual = '';

    for (const caractere of textoSeguro(texto)) {
      const tentativa = atual + caractere;

      if (
        atual &&
        fonte.widthOfTextAtSize(tentativa, 9) > limite
      ) {
        linhas.push(atual);
        atual = caractere;
      } else {
        atual = tentativa;
      }
    }

    linhas.push(atual);

    return linhas;
  }

  function desenharLinha(
    celulas: string[][],
    alturaLinha: number,
    cabecalho = false,
    destaque = false
  ) {
    let x = margem;

    pagina.drawRectangle({
      x: margem,
      y: y - alturaLinha,
      width: largura - margem * 2,
      height: alturaLinha,
      color: cabecalho
        ? verde
        : destaque
          ? cinza
          : branco,
      borderColor: cinza,
      borderWidth: 0.5,
    });

    celulas.forEach((linhas, indice) => {
      const font =
        cabecalho || destaque ? negrito : fonte;

      linhas.forEach((texto, numeroLinha) => {
        const seguro = textoSeguro(texto);

        const larguraTexto = font.widthOfTextAtSize(
          seguro,
          9
        );

        const tamanho = Math.min(
          9,
          ((larguras[indice] - 10) /
            Math.max(larguraTexto, 1)) *
            9
        );

        const textoLargura = font.widthOfTextAtSize(
          seguro,
          tamanho
        );

        const posicaoX =
          indice > 1 && !cabecalho
            ? x + larguras[indice] - textoLargura - 5
            : x + 5;

        pagina.drawText(seguro, {
          x: posicaoX,
          y: y - 13 - numeroLinha * 11,
          size: tamanho,
          font,
          color: cabecalho ? branco : preto,
        });
      });

      x += larguras[indice];
    });

    y -= alturaLinha;
  }

  function desenharCabecalho() {
    pagina.drawText('ESTOQUE APROV', {
      x: margem,
      y: 563,
      size: 16,
      font: negrito,
      color: verde,
    });

    pagina.drawText(
      textoSeguro(tituloRelatorio(dados)),
      {
        x: margem,
        y: 544,
        size: 12,
        font: negrito,
        color: preto,
      }
    );

    pagina.drawText(
      'Período: ' + periodoTexto(dados),
      {
        x: margem,
        y: 528,
        size: 10,
        font: fonte,
        color: preto,
      }
    );

    y = 512;

    desenharLinha(
      [
        ['Gênero'],
        ['Un.'],
        ...colunas.map((coluna) => [...coluna.pdf]),
      ],
      34,
      true
    );
  }

  function adicionarItem(
    nome: string,
    unidade: string,
    item: Quantidades,
    destaque = false
  ) {
    const nomeQuebrado = quebrarTexto(nome, 178);

    const alturaLinha = Math.max(
      23,
      nomeQuebrado.length * 11 + 10
    );

    if (y - alturaLinha < 42) {
      pagina = pdf.addPage([largura, altura]);
      desenharCabecalho();
    }

    desenharLinha(
      [
        nomeQuebrado,
        [unidade],
        ...colunas.map((coluna) => [
          formatarNumero(item[coluna.chave]),
        ]),
      ],
      alturaLinha,
      false,
      destaque
    );
  }

  desenharCabecalho();

  for (const item of dados.itens) {
    adicionarItem(
      item.genero,
      item.unidade,
      item
    );
  }

  for (const total of dados.totaisPorUnidade) {
    adicionarItem(
      'TOTAL POR UNIDADE',
      total.unidade,
      total,
      true
    );
  }

  if (dados.itens.length === 0) {
    pagina.drawText('Nenhum gênero QS cadastrado.', {
      x: margem,
      y: y - 25,
      size: 11,
      font: fonte,
    });
  }

  const paginas = pdf.getPages();

  paginas.forEach((p, indice) => {
    p.drawText(
      'Documento de apoio à elaboração do QDAA.',
      {
        x: margem,
        y: 22,
        size: 8,
        font: fonte,
        color: preto,
      }
    );

    p.drawText(
      `Página ${indice + 1} de ${paginas.length}`,
      {
        x: largura - 110,
        y: 22,
        size: 8,
        font: fonte,
        color: preto,
      }
    );
  });

  const arquivo = await pdf.save();

  const bytes = new Uint8Array(arquivo.length);

  bytes.set(arquivo);

  baixarArquivo(
    new Blob([bytes], {
      type: 'application/pdf',
    }),
    nomeArquivo(dados) + '.pdf'
  );
}

/* ==================================================
   COMPONENTES VISUAIS
================================================== */

function Indicador({
  titulo,
  valor,
}: {
  titulo: string;
  valor: number;
}) {
  return (
    <div className="qdaa-indicador">
      <span>{titulo}</span>
      <strong>{valor}</strong>
    </div>
  );
}

function Tabela({
  itens,
  totais = [],
}: {
  itens: ItemQDAA[];
  totais?: TotalUnidade[];
}) {
  return (
    <div className="qdaa-tabela-container">
      <table className="qdaa-tabela">
        <thead>
          <tr>
            <th>Gênero</th>
            <th>Un.</th>

            {colunas.map((coluna) => (
              <th key={coluna.chave}>
                {coluna.titulo}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {itens.map((item) => (
            <tr key={item.generoId}>
              <td>{item.genero}</td>
              <td>{item.unidade}</td>

              {colunas.map((coluna) => (
                <td key={coluna.chave}>
                  {formatarNumero(item[coluna.chave])}
                </td>
              ))}
            </tr>
          ))}

          {itens.length === 0 && (
            <tr>
              <td colSpan={10}>
                Nenhum gênero encontrado.
              </td>
            </tr>
          )}
        </tbody>

        {totais.length > 0 && (
          <tfoot>
            {totais.map((total) => (
              <tr key={total.unidade}>
                <th>Total</th>
                <th>{total.unidade}</th>

                {colunas.map((coluna) => (
                  <th key={coluna.chave}>
                    {formatarNumero(
                      total[coluna.chave]
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </tfoot>
        )}
      </table>
    </div>
  );
}

/* ==================================================
   TELA PRINCIPAL
================================================== */

export default function ApoioQDAAPage() {
  const hoje = new Date();

  const [ano, setAno] = useState(
    hoje.getFullYear()
  );

  const [mes, setMes] = useState(
    hoje.getMonth() + 1
  );

  const [duracao, setDuracao] = useState(1);

  const [dados, setDados] =
    useState<DadosQDAA | null>(null);

  const [carregando, setCarregando] = useState(false);

  const [exportando, setExportando] =
    useState<'excel' | 'pdf' | null>(null);

  const [erro, setErro] = useState('');

  const [visualizacao, setVisualizacao] =
    useState<'consolidado' | 'individual'>(
      'consolidado'
    );

  const [busca, setBusca] = useState('');

  const [filtro, setFiltro] =
    useState('todos');

  const [generoAberto, setGeneroAberto] =
    useState<string | null>(null);

  function limparConsulta() {
    setDados(null);
    setErro('');
    setGeneroAberto(null);
  }

  async function carregarQDAA() {
    setErro('');

    if (
      !Number.isInteger(ano) ||
      ano < 2000 ||
      ano > 2100
    ) {
      setErro('Informe um ano válido.');
      return;
    }

    setCarregando(true);
    setDados(null);

    try {
      const resposta = await fetch(
        `/api/relatorios/qdaa?ano=${ano}&mes=${mes}&meses=${duracao}`,
        {
          cache: 'no-store',
        }
      );

      const json = await resposta.json();

      if (!resposta.ok) {
        setErro(
          json.error ||
            'Não foi possível gerar o QDAA.'
        );

        return;
      }

      if (!Array.isArray(json.itens)) {
        setErro(
          'O relatório recebido está incompleto.'
        );

        return;
      }

      setDados(json);
      setGeneroAberto(null);
      setBusca('');
      setFiltro('todos');

    } catch {
      setErro(
        'Não foi possível consultar os dados do QDAA.'
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarQDAA();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function gerarArquivo(
    tipo: 'excel' | 'pdf'
  ) {
    if (!dados) return;

    setErro('');
    setExportando(tipo);

    try {
      if (tipo === 'excel') {
        await exportarExcel(dados);
      } else {
        await exportarPDF(dados);
      }
    } catch {
      setErro(
        'Não foi possível gerar o arquivo. Tente novamente.'
      );
    } finally {
      setExportando(null);
    }
  }

  const ocupado =
    carregando || exportando !== null;

  const itensFiltrados =
    dados?.itens.filter((item) => {
      const correspondeBusca = normalizar(
        item.genero
      ).includes(
        normalizar(busca.trim())
      );

      if (!correspondeBusca) {
        return false;
      }

      if (filtro === 'com-movimento') {
        return item.movimentacoesNoMes > 0;
      }

      if (filtro === 'sem-movimento') {
        return item.movimentacoesNoMes === 0;
      }

      if (filtro === 'zerados') {
        return item.estoqueFinalCalculado === 0;
      }

      return true;
    }) || [];

  const semFiltros =
    filtro === 'todos' && !busca.trim();

  return (
    <main className="qdaa-pagina">
      <div className="qdaa-tela">

        <header className="qdaa-cabecalho">
          <Link href="/qdaa" className="back">
            ← QDAA
          </Link>

          <h1>Apoio ao QDAA</h1>

          <p className="muted">
            Consolidação e conferência dos gêneros QS.
          </p>
        </header>

        <section className="qdaa-painel">

          <strong>Período de consulta</strong>

          <div className="qdaa-campos">

            <label>
              Tipo de consulta

              <select
                value={duracao}
                disabled={ocupado}
                onChange={(e) => {
                  setDuracao(Number(e.target.value));
                  limparConsulta();
                }}
              >
                <option value={1}>
                  Mensal
                </option>

                <option value={2}>
                  Bimestral
                </option>
              </select>
            </label>

            <label>
              {duracao === 2
                ? 'Mês inicial'
                : 'Mês'}

              <select
                value={mes}
                disabled={ocupado}
                onChange={(e) => {
                  setMes(Number(e.target.value));
                  limparConsulta();
                }}
              >
                {meses.map((nome, indice) => (
                  <option
                    key={nome}
                    value={indice + 1}
                  >
                    {nome}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Ano

              <input
                type="number"
                min="2000"
                max="2100"
                value={ano}
                disabled={ocupado}
                onChange={(e) => {
                  setAno(Number(e.target.value));
                  limparConsulta();
                }}
              />
            </label>

          </div>

          {duracao === 2 && (
            <p className="muted">
              Consulta de dois meses consecutivos
              para apoio ao ressuprimento QS.
            </p>
          )}

          <button
            type="button"
            className="qdaa-botao qdaa-principal"
            onClick={carregarQDAA}
            disabled={ocupado}
          >
            {carregando
              ? 'Gerando...'
              : 'Gerar QDAA'}
          </button>

          {erro && (
            <div className="error" role="alert">
              {erro}
            </div>
          )}

        </section>

        {dados && (
          <>
            <section className="qdaa-resumo">

              <strong>
                {tituloRelatorio(dados)}
              </strong>

              <p className="muted">
                {periodoTexto(dados)}
              </p>

              <div className="qdaa-indicadores">

                <Indicador
                  titulo="Cadastrados"
                  valor={
                    dados.estatisticas.generosCadastrados
                  }
                />

                <Indicador
                  titulo="Com movimento"
                  valor={
                    dados.estatisticas.generosComMovimento
                  }
                />

                <Indicador
                  titulo="Sem movimento"
                  valor={
                    dados.estatisticas.generosSemMovimento
                  }
                />

              </div>

              <div className="qdaa-acoes">

                <button
                  type="button"
                  className="qdaa-botao"
                  disabled={ocupado}
                  onClick={() => gerarArquivo('excel')}
                >
                  {exportando === 'excel'
                    ? 'Gerando Excel...'
                    : '↓ Excel'}
                </button>

                <button
                  type="button"
                  className="qdaa-botao"
                  disabled={ocupado}
                  onClick={() => gerarArquivo('pdf')}
                >
                  {exportando === 'pdf'
                    ? 'Gerando PDF...'
                    : '↓ PDF'}
                </button>

                <button
                  type="button"
                  className="qdaa-botao"
                  disabled={ocupado}
                  onClick={() => window.print()}
                >
                  Imprimir
                </button>

              </div>

              <p className="muted">
                Os arquivos e a impressão incluem
                todos os gêneros QS do período.
              </p>

            </section>

            <section className="qdaa-painel">

              <div className="qdaa-acoes">

                <button
                  type="button"
                  className={
                    'qdaa-botao ' +
                    (visualizacao === 'consolidado'
                      ? 'qdaa-principal'
                      : '')
                  }
                  aria-pressed={
                    visualizacao === 'consolidado'
                  }
                  onClick={() => {
                    setVisualizacao('consolidado');
                  }}
                >
                  Consolidado
                </button>

                <button
                  type="button"
                  className={
                    'qdaa-botao ' +
                    (visualizacao === 'individual'
                      ? 'qdaa-principal'
                      : '')
                  }
                  aria-pressed={
                    visualizacao === 'individual'
                  }
                  onClick={() => {
                    setVisualizacao('individual');
                  }}
                >
                  Por gênero
                </button>

              </div>

              <div className="qdaa-filtros">

                <label>
                  Buscar gênero

                  <input
                    type="search"
                    placeholder="Nome do gênero..."
                    value={busca}
                    onChange={(e) => {
                      setBusca(e.target.value);
                    }}
                  />
                </label>

                <label>
                  Filtrar

                  <select
                    value={filtro}
                    onChange={(e) => {
                      setFiltro(e.target.value);
                    }}
                  >
                    <option value="todos">
                      Todos os gêneros
                    </option>

                    <option value="com-movimento">
                      Com movimento
                    </option>

                    <option value="sem-movimento">
                      Sem movimento
                    </option>

                    <option value="zerados">
                      Saldo final zerado
                    </option>

                  </select>
                </label>

              </div>

              <p className="muted">
                {itensFiltrados.length} gênero(s)
                encontrado(s).
              </p>

              {visualizacao === 'consolidado' ? (
                <>
                  <p className="muted">
                    Deslize a tabela lateralmente
                    para visualizar todas as colunas.
                  </p>

                  <Tabela
                    itens={itensFiltrados}
                    totais={
                      semFiltros
                        ? dados.totaisPorUnidade
                        : []
                    }
                  />
                </>
              ) : (
                <div className="qdaa-lista">

                  {itensFiltrados.length === 0 && (
                    <p className="muted">
                      Nenhum gênero encontrado.
                    </p>
                  )}

                  {itensFiltrados.map((item) => {
                    const aberto =
                      generoAberto === item.generoId;

                    return (
                      <article
                        key={item.generoId}
                        className="qdaa-genero"
                      >

                        <div className="qdaa-genero-linha">

                          <div>
                            <strong>
                              {item.genero}
                            </strong>

                            <div className="muted">
                              Saldo final:{' '}
                              {formatarNumero(
                                item.estoqueFinalCalculado
                              )}{' '}
                              {item.unidade}
                            </div>
                          </div>

                          <button
                            type="button"
                            className="qdaa-botao"
                            aria-expanded={aberto}
                            onClick={() => {
                              setGeneroAberto(
                                aberto
                                  ? null
                                  : item.generoId
                              );
                            }}
                          >
                            {aberto
                              ? 'Fechar'
                              : 'Consultar'}
                          </button>

                        </div>

                        {aberto && (
                          <div className="qdaa-detalhes">

                            {colunas.map((coluna) => (
                              <div key={coluna.chave}>

                                <span>
                                  {coluna.titulo}
                                </span>

                                <strong>
                                  {formatarNumero(
                                    item[coluna.chave]
                                  )}{' '}
                                  {item.unidade}
                                </strong>

                              </div>
                            ))}

                            <div className="qdaa-atual">
                              <span>
                                Estoque físico atual
                              </span>

                              <strong>
                                {formatarNumero(
                                  item.estoqueAtual
                                )}{' '}
                                {item.unidade}
                              </strong>
                            </div>

                          </div>
                        )}

                      </article>
                    );
                  })}

                </div>
              )}

            </section>
          </>
        )}

        <NavegacaoInferior
          voltarHref="/qdaa"
          voltarTexto="QDAA"
        />

      </div>

      {dados && (
        <section className="qdaa-impressao">

          <h1>ESTOQUE APROV</h1>

          <h2>{tituloRelatorio(dados)}</h2>

          <p>Período: {periodoTexto(dados)}</p>

          <Tabela
            itens={dados.itens}
            totais={dados.totaisPorUnidade}
          />

          <p>
            Documento de apoio à elaboração do QDAA.
          </p>

        </section>
      )}

      <style>{`
        .qdaa-cabecalho {
          margin-bottom: 16px;
        }

        .qdaa-cabecalho h1 {
          font-size: 23px;
          margin-bottom: 5px;
        }

        .qdaa-painel {
          background: #0c1811;
          border: 1px solid #284334;
          border-radius: 12px;
          padding: 12px;
          margin: 14px 0;
        }

        .qdaa-campos {
          display: grid;
          grid-template-columns:
            1fr 1fr minmax(80px, .65fr);
          gap: 8px;
          margin-top: 12px;
        }

        .qdaa-campos label,
        .qdaa-filtros label {
          min-width: 0;
          font-size: 14px;
        }

        .qdaa-botao {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: auto;
          min-height: 36px;
          padding: 7px 11px;
          border-radius: 7px;
          border: 1px solid #70543c;
          background: #49382b;
          color: #f4e8dc;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }

        .qdaa-principal {
          background: #2b8a57;
          color: white;
          border-color: #357b52;
        }

        .qdaa-resumo {
          margin-top: 16px;
        }

        .qdaa-indicadores {
          display: grid;
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
          gap: 7px;
        }

        .qdaa-indicador {
          background: #0c1811;
          border: 1px solid #284334;
          border-radius: 10px;
          padding: 10px;
        }

        .qdaa-indicador span {
          display: block;
          font-size: 13px;
          line-height: 1.3;
          color: #b8c5bd;
        }

        .qdaa-indicador strong {
          display: block;
          margin-top: 3px;
          font-size: 23px;
        }

        .qdaa-acoes {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 7px;
          margin: 10px 0;
        }

        .qdaa-filtros {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 9px;
          margin-top: 12px;
        }

        .qdaa-tabela-container {
          width: 100%;
          overflow-x: auto;
          border: 1px solid #284334;
          border-radius: 8px;
          -webkit-overflow-scrolling: touch;
        }

        .qdaa-tabela {
          border-collapse: collapse;
          width: 100%;
          min-width: 1050px;
          font-size: 14px;
        }

        .qdaa-tabela th,
        .qdaa-tabela td {
          padding: 10px 9px;
          border-bottom: 1px solid #284334;
          text-align: right;
        }

        .qdaa-tabela th {
          background: #183d2a;
          font-weight: 700;
          line-height: 1.3;
        }

        .qdaa-tabela th:first-child,
        .qdaa-tabela td:first-child {
          text-align: left;
          min-width: 180px;
        }

        .qdaa-tabela tbody tr:nth-child(even) {
          background: #102018;
        }

        .qdaa-tabela tfoot {
          font-weight: 700;
        }

        .qdaa-lista {
          display: grid;
          gap: 8px;
        }

        .qdaa-genero {
          border: 1px solid #284334;
          border-radius: 10px;
          background: #101d15;
          overflow: hidden;
        }

        .qdaa-genero-linha {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 11px;
        }

        .qdaa-genero-linha strong {
          font-size: 15px;
          line-height: 1.35;
        }

        .qdaa-detalhes {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 12px;
          border-top: 1px solid #284334;
          padding: 12px;
        }

        .qdaa-detalhes span {
          display: block;
          color: #b8c5bd;
          font-size: 13px;
        }

        .qdaa-detalhes strong {
          display: block;
          font-size: 15px;
        }

        .qdaa-atual {
          grid-column: 1 / -1;
          border-top: 1px solid #284334;
          padding-top: 10px;
        }

        .qdaa-impressao {
          display: none;
        }

        @media (max-width: 600px) {
          .qdaa-campos {
            grid-template-columns: 1fr 1fr;
          }

          .qdaa-campos label:first-child {
            grid-column: 1 / -1;
          }

          .qdaa-filtros {
            grid-template-columns: 1fr;
            gap: 2px;
          }

          .qdaa-indicador {
            padding: 9px 7px;
          }

          .qdaa-indicador strong {
            font-size: 21px;
          }

          .qdaa-botao {
            min-height: 36px;
            font-size: 13px;
          }
        }

        @media print {
          @page {
            size: A4 landscape;
            margin: 10mm;
          }

          html,
          body {
            background: white !important;
            color: black !important;
          }

          .qdaa-tela {
            display: none !important;
          }

          .qdaa-impressao {
            display: block !important;
            color: black !important;
          }

          .qdaa-pagina {
            max-width: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }

          .qdaa-impressao h1 {
            font-size: 20px;
            margin: 0 0 8px;
          }

          .qdaa-impressao h2 {
            font-size: 16px;
          }

          .qdaa-impressao
          .qdaa-tabela-container {
            overflow: visible !important;
            border: none;
          }

          .qdaa-impressao .qdaa-tabela {
            min-width: 0 !important;
            width: 100% !important;
            font-size: 10px;
          }

          .qdaa-impressao th,
          .qdaa-impressao td {
            border: 1px solid #aaa;
            padding: 5px;
            color: black !important;
            background: white !important;
            overflow-wrap: anywhere;
            min-width: 0 !important;
          }

          .qdaa-impressao th {
            background: #ddd !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .qdaa-impressao thead {
            display: table-header-group;
          }

          .qdaa-impressao tfoot {
            display: table-row-group;
          }

          .qdaa-impressao tr {
            break-inside: avoid;
          }
        }
      `}</style>

    </main>
  );
}
