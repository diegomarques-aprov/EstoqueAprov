import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireOperacaoEstoque } from '@/lib/guard';

const body = z.object({
  genero: z.string().trim().min(1),
  classe: z.enum(['QS', 'QR']),
  unidade: z.string().trim().min(1),

  ajuste: z
    .number()
    .finite()
    .refine((valor) => valor !== 0),

  motivo: z.string().trim().min(3),
});

const EPSILON = 1e-9;

export async function POST(req: Request) {
  const g = await requireOperacaoEstoque();

  if (g.error) {
    return g.error;
  }

  const p = body.safeParse(await req.json());

  if (!p.success) {
    return Response.json(
      {
        error:
          'Informe o gênero, um ajuste diferente de zero e o motivo da correção.',
      },
      { status: 400 }
    );
  }

  try {
    await prisma.$transaction(async (tx) => {
      const genero = await tx.genero.findFirst({
        where: {
          nome: p.data.genero,
          classe: p.data.classe,
          unidade: {
            sigla: p.data.unidade,
          },
          situacao: 'ATIVO',
        },
        include: {
          unidade: true,
        },
      });

      if (!genero) {
        throw new Error('GENERO_NAO_ENCONTRADO');
      }

      const estoques = await tx.estoqueLocal.findMany({
        where: {
          generoId: genero.id,
        },
        orderBy: [
          {
            quantidade: 'desc',
          },
        ],
      });

      if (estoques.length === 0) {
        throw new Error('ESTOQUE_NAO_ENCONTRADO');
      }

      const saldoAnterior = estoques.reduce(
        (total, estoque) =>
          total + Number(estoque.quantidade),
        0
      );

      const saldoNovo =
        saldoAnterior + p.data.ajuste;

      if (saldoNovo < -EPSILON) {
        throw new Error('NEGATIVO');
      }

      /*
       * AJUSTE POSITIVO
       *
       * Acrescenta a diferença em um dos
       * registros físicos já existentes.
       */
      if (p.data.ajuste > 0) {
        const destino = estoques[0];

        const quantidadeAnterior =
          Number(destino.quantidade);

        const quantidadeNova =
          quantidadeAnterior +
          p.data.ajuste;

        await tx.estoqueLocal.update({
          where: {
            id: destino.id,
          },
          data: {
            quantidade: quantidadeNova,
          },
        });

        await tx.movimentacaoEstoque.create({
          data: {
            tipo: 'CORRECAO',
            classe: genero.classe,
            generoId: genero.id,
            loteId: destino.loteId,
            localOrigemId: null,
            localDestinoId: destino.localId,
            quantidade: p.data.ajuste,
            observacao: p.data.motivo,
            usuarioId: g.user!.id,
          },
        });

        await tx.auditoria.create({
          data: {
            usuarioId: g.user!.id,
            acao: 'CORRECAO_ESTOQUE',
            entidade: 'Genero',
            entidadeId: genero.id,

            dadosAnteriores: {
              saldoTotal: saldoAnterior,
            },

            dadosNovos: {
              ajuste: p.data.ajuste,
              saldoTotal: saldoNovo,
              motivo: p.data.motivo,
            },
          },
        });

        return;
      }

      /*
       * AJUSTE NEGATIVO
       *
       * A quantidade é abatida dos registros
       * físicos existentes até completar
       * exatamente o valor informado.
       */
      let restante =
        Math.abs(p.data.ajuste);

      for (const estoque of estoques) {
        if (restante <= EPSILON) {
          break;
        }

        const disponivel =
          Number(estoque.quantidade);

        if (disponivel <= EPSILON) {
          continue;
        }

        const retirar =
          Math.min(disponivel, restante);

        const novoSaldo =
          disponivel - retirar;

        await tx.estoqueLocal.update({
          where: {
            id: estoque.id,
          },
          data: {
            quantidade:
              Math.abs(novoSaldo) <= EPSILON
                ? 0
                : novoSaldo,
          },
        });

        await tx.movimentacaoEstoque.create({
          data: {
            tipo: 'CORRECAO',
            classe: genero.classe,
            generoId: genero.id,
            loteId: estoque.loteId,
            localOrigemId: estoque.localId,
            localDestinoId: null,
            quantidade: retirar,
            observacao: p.data.motivo,
            usuarioId: g.user!.id,
          },
        });

        restante -= retirar;
      }

      if (restante > EPSILON) {
        throw new Error('NEGATIVO');
      }

      await tx.auditoria.create({
        data: {
          usuarioId: g.user!.id,
          acao: 'CORRECAO_ESTOQUE',
          entidade: 'Genero',
          entidadeId: genero.id,

          dadosAnteriores: {
            saldoTotal: saldoAnterior,
          },

          dadosNovos: {
            ajuste: p.data.ajuste,
            saldoTotal:
              Math.abs(saldoNovo) <= EPSILON
                ? 0
                : saldoNovo,
            motivo: p.data.motivo,
          },
        },
      });
    });

    return Response.json({
      ok: true,
    });
  } catch (error) {
    const mensagem =
      error instanceof Error
        ? error.message
        : '';

    if (mensagem === 'NEGATIVO') {
      return Response.json(
        {
          error:
            'A correção é maior que o saldo total disponível deste gênero.',
        },
        { status: 409 }
      );
    }

    if (
      mensagem === 'GENERO_NAO_ENCONTRADO' ||
      mensagem === 'ESTOQUE_NAO_ENCONTRADO'
    ) {
      return Response.json(
        {
          error:
            'O gênero ou saldo de estoque informado não foi encontrado.',
        },
        { status: 404 }
      );
    }

    console.error(error);

    return Response.json(
      {
        error:
          'Não foi possível registrar a correção. Nenhuma alteração foi efetivada.',
      },
      { status: 409 }
    );
  }
}
