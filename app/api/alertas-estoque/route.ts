import { prisma } from '@/lib/prisma';
import { requireOperacaoEstoque } from '@/lib/guard';

export const dynamic = 'force-dynamic';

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

function dataLocal() {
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

  return Date.UTC(ano, mes - 1, dia);
}

function arredondar(valor: number) {
  return Math.round(valor * 1000) / 1000;
}

export async function GET(req: Request) {
  const guard = await requireOperacaoEstoque();

  if (guard.error) {
    return guard.error;
  }

  try {
    const params = new URL(req.url).searchParams;
    const classe = params.get('classe');

    const filtroClasse =
      classe === 'QS' || classe === 'QR'
        ? { classe: classe as 'QS' | 'QR' }
        : {};

    const generos = await prisma.genero.findMany({
      where: filtroClasse,

      include: {
        unidade: true,

        categoria: {
          include: {
            grupo: true,
          },
        },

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
    });

    const prestesAcabar: AlertaQuantidade[] = [];
    const zerados: AlertaQuantidade[] = [];

    const mapaLotes = new Map<
      string,
      AlertaValidade
    >();

    const hoje = dataLocal();
    const limiteDias = 30;

    /* ALERTAS DE QUANTIDADE */

    for (const genero of generos) {
      const quantidade = arredondar(
        genero.estoques.reduce(
          (total, estoque) =>
            total + Number(estoque.quantidade),
          0
        )
      );

      const estoqueMinimo =
        genero.estoqueMinimo == null
          ? null
          : Number(genero.estoqueMinimo);

      const item: AlertaQuantidade = {
        id: genero.id,
        nome: genero.nome,
        classe: genero.classe,
        situacao: genero.situacao,
        unidade: genero.unidade.sigla,
        quantidade,
        estoqueMinimo,

        grupo:
          genero.categoria?.grupo?.nome ||
          'Sem grupo',

        categoria:
          genero.categoria?.nome ||
          'Sem categoria',
      };

      /*
       * Alertas de reposição somente para
       * gêneros ativos.
       *
       * Os inativos continuam aparecendo
       * normalmente na consulta geral.
       */

      if (genero.situacao === 'ATIVO') {
        if (quantidade <= 0) {
          zerados.push(item);
        } else if (
          estoqueMinimo !== null &&
          estoqueMinimo > 0 &&
          quantidade < estoqueMinimo
        ) {
          prestesAcabar.push(item);
        }
      }

      /* CONSULTA COMPLETA DE VALIDADES */

      for (const estoque of genero.estoques) {
        const saldo = Number(
          estoque.quantidade
        );

        /*
         * Não apresentar lotes que já
         * foram totalmente consumidos.
         */

        if (saldo <= 0) {
          continue;
        }

        const lote = estoque.lote;

        /*
         * Somente lotes que possuem
         * data de validade cadastrada.
         */

        if (!lote || !lote.validade) {
          continue;
        }

        const validade = new Date(
          lote.validade
        );

        if (
          Number.isNaN(validade.getTime())
        ) {
          continue;
        }

        const diaValidade = Date.UTC(
          validade.getUTCFullYear(),
          validade.getUTCMonth(),
          validade.getUTCDate()
        );

        const diasRestantes = Math.round(
          (diaValidade - hoje) / 86400000
        );

        /*
         * Incluir todas as datas de validade,
         * independentemente da quantidade
         * de dias restantes.
         *
         * A separação dos alertas de 30 dias
         * será realizada posteriormente.
         */

        /*
         * Agrupar o mesmo lote quando
         * estiver em mais de um local.
         */

        const existente = mapaLotes.get(
          lote.id
        );

        if (existente) {
          existente.quantidade = arredondar(
            existente.quantidade + saldo
          );

          if (
            !existente.locais.includes(
              estoque.local.nome
            )
          ) {
            existente.locais.push(
              estoque.local.nome
            );
          }
        } else {
          mapaLotes.set(lote.id, {
            id: lote.id,
            generoId: genero.id,
            nome: genero.nome,
            classe: genero.classe,
            situacao: genero.situacao,
            unidade: genero.unidade.sigla,
            lote: lote.numero,

            validade: validade
              .toISOString()
              .slice(0, 10),

            quantidade: saldo,
            diasRestantes,

            locais: [
              estoque.local.nome,
            ],
          });
        }
      }
    }

    /* RELAÇÃO COMPLETA DE VALIDADES */

    const lotes = Array.from(
      mapaLotes.values()
    );

    /*
     * Organizar pela validade mais próxima.
     *
     * Em caso de datas iguais, organizar
     * alfabeticamente pelo nome do gênero.
     */

    const todasValidades = [...lotes].sort(
      (a, b) => {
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
      }
    );

    /* GÊNEROS A VENCER */

    const aVencer = todasValidades.filter(
      (item) =>
        item.diasRestantes >= 0 &&
        item.diasRestantes <= limiteDias
    );

    /* GÊNEROS VENCIDOS */

    const vencidos = todasValidades.filter(
      (item) =>
        item.diasRestantes < 0
    );

    /* GÊNEROS COM VALIDADE ACIMA DE 30 DIAS */

    const dentroDaValidade =
      todasValidades.filter(
        (item) =>
          item.diasRestantes > limiteDias
      );

    /* ORDENAÇÃO ALFABÉTICA */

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

    /* RESULTADO */

    return Response.json(
      {
        classe:
          classe === 'QS' ||
          classe === 'QR'
            ? classe
            : 'TODOS',

        limiteDias,

        resumo: {
          prestesAcabar:
            prestesAcabar.length,

          zerados:
            zerados.length,

          aVencer:
            aVencer.length,

          vencidos:
            vencidos.length,

          todasValidades:
            todasValidades.length,

          dentroDaValidade:
            dentroDaValidade.length,
        },

        prestesAcabar,
        zerados,
        aVencer,
        vencidos,

        /*
         * Novas informações para a
         * consulta completa de validades.
         */

        todasValidades,
        dentroDaValidade,
      },

      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error) {
    console.error(
      'Erro ao consultar alertas de estoque:',
      error
    );

    return Response.json(
      {
        error:
          'Não foi possível consultar os alertas do estoque.',
      },

      {
        status: 500,
      }
    );
  }
}
