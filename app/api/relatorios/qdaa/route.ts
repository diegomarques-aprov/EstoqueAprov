import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/guard';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function numero(valor: unknown) {
  return Number(valor || 0);
}

type MovimentoQDAA = {
  generoId: string;
  tipo: string;
  quantidade: number;
  dataOperacional: Date;
  localOrigemId?: string | null;
  localDestinoId?: string | null;
};

type Quantidades = {
  estoqueInicial: number;
  saldoInicialLancado: number;
  recebimentos: number;
  devolucoes: number;
  consumo: number;
  perdas: number;
  correcoes: number;
  estoqueFinalCalculado: number;
};

type ConsolidadoGenero = Quantidades & {
  generoId: string;
  genero: string;
  unidade: string;
  estoqueAtual: number;
  movimentacoesNoMes: number;
};

function impactoCorrecao(movimento: MovimentoQDAA) {
  if (movimento.localOrigemId && !movimento.localDestinoId) {
    return -Math.abs(movimento.quantidade);
  }

  if (movimento.localDestinoId && !movimento.localOrigemId) {
    return Math.abs(movimento.quantidade);
  }

  return 0;
}

function impactoEstoque(movimento: MovimentoQDAA) {
  switch (movimento.tipo) {
    case 'SALDO_INICIAL':
    case 'RECEBIMENTO':
    case 'DEVOLUCAO':
      return movimento.quantidade;

    case 'SAIDA':
    case 'PERDA':
      return -movimento.quantidade;

    case 'CORRECAO':
      return impactoCorrecao(movimento);

    default:
      return 0;
  }
}

function quantidadesZeradas(estoqueInicial = 0): Quantidades {
  return {
    estoqueInicial,
    saldoInicialLancado: 0,
    recebimentos: 0,
    devolucoes: 0,
    consumo: 0,
    perdas: 0,
    correcoes: 0,
    estoqueFinalCalculado: estoqueInicial,
  };
}

export async function GET(req: Request) {
  const g = await requireAdmin();

  if (g.error) return g.error;

  const q = new URL(req.url).searchParams;
  const agora = new Date();

  const ano = Number(q.get('ano') || agora.getUTCFullYear());
  const mes = Number(q.get('mes') || agora.getUTCMonth() + 1);
  const meses = Number(q.get('meses') ?? '1');

  if (!Number.isInteger(ano) || ano < 2000 || ano > 2100) {
    return Response.json(
      { error: 'Ano inválido.' },
      { status: 400 }
    );
  }

  if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
    return Response.json(
      { error: 'Mês inválido.' },
      { status: 400 }
    );
  }

  if (meses !== 1 && meses !== 2) {
    return Response.json(
      { error: 'Selecione um período de um ou dois meses.' },
      { status: 400 }
    );
  }

  const inicio = new Date(
    Date.UTC(ano, mes - 1, 1)
  );

  const fimExclusivo = new Date(
    Date.UTC(ano, mes - 1 + meses, 1)
  );

  // Inclui todos os gêneros QS, inclusive inativos e sem estoque.

  const generos = await prisma.genero.findMany({
    where: { classe: 'QS' },
    include: { unidade: true },
    orderBy: { nome: 'asc' },
  });

  // Demais movimentos usam a data de lançamento.
  // A recomposição de uma saída cancelada não pode ser contada duas vezes.

  const movimentosGerais =
    await prisma.movimentacaoEstoque.findMany({
      where: {
        classe: 'QS',
        tipo: {
          in: [
            'SALDO_INICIAL',
            'DEVOLUCAO',
            'PERDA',
            'CORRECAO',
            'TRANSFERENCIA',
          ],
        },

        NOT: {
          AND: [
            { tipo: 'CORRECAO' },
            { referenciaTipo: 'CancelamentoSaida' },
          ],
        },

        criadoEm: { lt: fimExclusivo },
      },

      select: {
        generoId: true,
        tipo: true,
        quantidade: true,
        criadoEm: true,
        localOrigemId: true,
        localDestinoId: true,
      },

      orderBy: { criadoEm: 'asc' },
    });

  const recebimentos = await prisma.itemRecebimento.findMany({
    where: {
      recebimento: {
        classe: 'QS',
        data: { lt: fimExclusivo },
      },
    },

    select: {
      generoId: true,
      quantidade: true,
      recebimento: {
        select: { data: true },
      },
    },
  });

  const saidas = await prisma.itemSaida.findMany({
    where: {
      saida: {
        classe: 'QS',
        canceladaEm: null,
        data: { lt: fimExclusivo },
      },
    },

    select: {
      generoId: true,
      quantidade: true,
      saida: {
        select: { data: true },
      },
    },
  });

  const movimentos: MovimentoQDAA[] = [
    ...movimentosGerais.map((m) => ({
      generoId: m.generoId,
      tipo: m.tipo,
      quantidade: numero(m.quantidade),
      dataOperacional: m.criadoEm,
      localOrigemId: m.localOrigemId,
      localDestinoId: m.localDestinoId,
    })),

    ...recebimentos.map((item) => ({
      generoId: item.generoId,
      tipo: 'RECEBIMENTO',
      quantidade: numero(item.quantidade),
      dataOperacional: item.recebimento.data,
    })),

    ...saidas.map((item) => ({
      generoId: item.generoId,
      tipo: 'SAIDA',
      quantidade: numero(item.quantidade),
      dataOperacional: item.saida.data,
    })),
  ];

  const estoqueAtualRegistros =
    await prisma.estoqueLocal.findMany({
      where: {
        genero: { classe: 'QS' },
      },

      select: {
        generoId: true,
        quantidade: true,
      },
    });

  const estoqueAtualPorGenero = new Map<string, number>();

  for (const item of estoqueAtualRegistros) {
    estoqueAtualPorGenero.set(
      item.generoId,
      (estoqueAtualPorGenero.get(item.generoId) || 0) +
        numero(item.quantidade)
    );
  }

  const estoqueInicialPorGenero = new Map<string, number>();

  for (const movimento of movimentos) {
    if (movimento.dataOperacional < inicio) {
      estoqueInicialPorGenero.set(
        movimento.generoId,
        (estoqueInicialPorGenero.get(movimento.generoId) || 0) +
          impactoEstoque(movimento)
      );
    }
  }

  const consolidado = new Map<string, ConsolidadoGenero>();

  for (const genero of generos) {
    consolidado.set(genero.id, {
      generoId: genero.id,
      genero: genero.nome,
      unidade: genero.unidade.sigla,

      ...quantidadesZeradas(
        estoqueInicialPorGenero.get(genero.id) || 0
      ),

      estoqueAtual: estoqueAtualPorGenero.get(genero.id) || 0,
      movimentacoesNoMes: 0,
    });
  }

  for (const movimento of movimentos) {
    if (
      movimento.dataOperacional < inicio ||
      movimento.dataOperacional >= fimExclusivo
    ) {
      continue;
    }

    const item = consolidado.get(movimento.generoId);

    if (!item) continue;

    const quantidade = movimento.quantidade;

    // Transferências não alteram o estoque total.

    if (movimento.tipo !== 'TRANSFERENCIA') {
      item.movimentacoesNoMes += 1;
    }

    switch (movimento.tipo) {
      case 'SALDO_INICIAL':
        item.saldoInicialLancado += quantidade;
        break;

      case 'RECEBIMENTO':
        item.recebimentos += quantidade;
        break;

      case 'SAIDA':
        item.consumo += quantidade;
        break;

      case 'DEVOLUCAO':
        item.devolucoes += quantidade;
        break;

      case 'PERDA':
        item.perdas += quantidade;
        break;

      case 'CORRECAO':
        item.correcoes += impactoCorrecao(movimento);
        break;
    }

    item.estoqueFinalCalculado += impactoEstoque(movimento);
  }

  const itens = Array.from(consolidado.values());

  // Não soma unidades de medida diferentes.

  const totaisPorUnidade = new Map<
    string,
    Quantidades & { unidade: string }
  >();

  for (const item of itens) {
    let total = totaisPorUnidade.get(item.unidade);

    if (!total) {
      total = {
        unidade: item.unidade,
        ...quantidadesZeradas(),
      };

      totaisPorUnidade.set(item.unidade, total);
    }

    total.estoqueInicial += item.estoqueInicial;
    total.saldoInicialLancado += item.saldoInicialLancado;
    total.recebimentos += item.recebimentos;
    total.devolucoes += item.devolucoes;
    total.consumo += item.consumo;
    total.perdas += item.perdas;
    total.correcoes += item.correcoes;
    total.estoqueFinalCalculado += item.estoqueFinalCalculado;
  }

  const generosComMovimento = itens.filter(
    (item) => item.movimentacoesNoMes > 0
  ).length;

  return Response.json({
    relatorio: 'APOIO_QDAA_QS',

    descricao:
      meses === 1
        ? 'Consolidação mensal de gêneros QS da cadeia de suprimento.'
        : 'Consolidação bimestral de apoio ao planejamento QS.',

    periodo: {
      ano,
      mes,
      meses,

      inicio: inicio.toISOString().slice(0, 10),

      fim: new Date(fimExclusivo.getTime() - 1)
        .toISOString()
        .slice(0, 10),
    },

    classe: 'QS',

    estatisticas: {
      generosCadastrados: itens.length,
      generosComMovimento,
      generosSemMovimento: itens.length - generosComMovimento,
    },

    itens,

    totaisPorUnidade: Array.from(totaisPorUnidade.values()),

    formula: {
      descricao:
        'Estoque final = estoque inicial + saldo inicial lançado no período + recebimentos + devoluções - consumo - perdas ± correções.',
    },

    criterioDatas: {
      recebimentos:
        'Data operacional do recebimento.',

      saidas:
        'Data operacional da saída.',

      demaisMovimentos:
        'Data do lançamento enquanto não houver data operacional específica.',
    },

    observacoes: [
      'Somente gêneros classificados como QS são considerados.',

      'Gêneros QR não participam desta consolidação.',

      'Recebimentos e saídas são apropriados pela data operacional.',

      'Saídas canceladas não são consideradas consumo.',

      'Correções automáticas geradas pelo cancelamento de saída não são contabilizadas novamente no QDAA.',

      'Transferências entre locais não alteram o estoque total do gênero.',

      'Correções operacionais são registradas fisicamente com quantidade positiva; sua direção é determinada pelo local de origem ou destino.',

      'Correções que acrescentam estoque aparecem positivas e correções que reduzem estoque aparecem negativas.',

      'Os totais são separados por unidade de medida para evitar soma entre kg, litros e unidades.',

      'O QDAA é mensal. A consulta de dois meses serve de apoio ao planejamento QS.',

      'O relatório serve como apoio à conferência e elaboração do QDAA.',
    ],
  });
}
