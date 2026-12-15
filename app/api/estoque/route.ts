
import { prisma } from '@/lib/prisma';
import { requireOperacaoEstoque } from '@/lib/guard';

export async function GET(req: Request) {
  const guard = await requireOperacaoEstoque();

  if (guard.error) {
    return guard.error;
  }

  const params = new URL(req.url).searchParams;
  const classe = params.get('classe');
  const consultaCompleta =
    params.get('consultaCompleta') === 'true';

  const filtroClasse =
    classe === 'QS' || classe === 'QR'
      ? { classe: classe as 'QS' | 'QR' }
      : {};

  // Consulta completa de todos os gêneros cadastrados.
  // Inclui ativos, inativos e gêneros sem saldo.

  if (consultaCompleta) {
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
          select: {
            quantidade: true,
          },
        },
      },

      orderBy: {
        nome: 'asc',
      },
    });

    return Response.json(
      generos.map(({ estoques, ...genero }) => {
        const quantidade = estoques.reduce(
          (total, item) =>
            total + Number(item.quantidade),
          0
        );

        return {
          id: genero.id,
          generoId: genero.id,
          quantidade,
          genero,
          local: null,
          lote: null,
        };
      })
    );
  }

  // Mantém a consulta original para as demais
  // funcionalidades do sistema.

  const rows = await prisma.estoqueLocal.findMany({
    where: {
      genero: {
        situacao: 'ATIVO',
        ...filtroClasse,
      },
    },

    include: {
      genero: {
        include: {
          unidade: true,

          categoria: {
            include: {
              grupo: true,
            },
          },
        },
      },

      local: true,
      lote: true,
    },

    orderBy: [
      {
        genero: {
          categoria: {
            grupo: {
              nome: 'asc',
            },
          },
        },
      },

      {
        genero: {
          categoria: {
            nome: 'asc',
          },
        },
      },

      {
        genero: {
          nome: 'asc',
        },
      },
    ],
  });

  return Response.json(
    rows.map((item) => ({
      ...item,
      quantidade: Number(item.quantidade),
    }))
  );
}
