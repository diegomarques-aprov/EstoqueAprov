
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
  /* SEPARAR QS E QR */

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
          {grupos.map((grupo, indice) => (
            <div
              key={grupo.classe}
              style={{
                marginTop:
                  indice === 0
                    ? '2px'
                    : '14px',
              }}
            >
              {/* CABEÇALHO DA CLASSE */}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent:
                    'space-between',
                  gap: '8px',
                  padding: '8px 10px',
                  borderRadius: '7px',
                  background: grupo.fundo,
                  border:
                    `1px solid ${grupo.borda}`,
                  marginBottom: '4px',
                }}
              >
                <strong
                  style={{
                    color: grupo.cor,
                    fontSize: '17px',
                    fontWeight: 700,
                  }}
                >
                  {grupo.classe}
                </strong>

                <span
                  style={{
                    color: grupo.cor,
                    fontSize: '14px',
                    fontWeight: 600,
                  }}
                >
                  {grupo.itens.length}{' '}
                  {grupo.itens.length === 1
                    ? 'ocorrência'
                    : 'ocorrências'}
                </span>
              </div>

              {/* CLASSE SEM OCORRÊNCIAS */}

              {grupo.itens.length === 0 && (
                <p
                  className="av-descricao"
                  style={{
                    padding: '5px 2px',
                  }}
                >
                  Nenhuma ocorrência.
                </p>
              )}

              {/* RELAÇÃO DOS GÊNEROS */}

              {grupo.itens.map((item) => (
                <article
                  key={item.id}
                  className="av-item"
                >
                  <div className="av-linha">
                    <div
                      className="av-nome-genero"
                    >
                      <strong>
                        {item.nome}
                      </strong>
                    </div>

                    <strong
                      className="av-quantidade"
                      style={{
                        color: cor,
                      }}
                    >
                      {formatarQuantidade(
                        item.quantidade
                      )}{' '}
                      {item.unidade}
                    </strong>
                  </div>

                  {/* ESTOQUE MÍNIMO */}

                  {item.minimo !== undefined && (
                    <p
                      className="av-info-item"
                    >
                      Estoque mínimo:{' '}

                      {formatarQuantidade(
                        item.minimo
                      )}{' '}

                      {item.unidade}
                    </p>
                  )}

                  {/* LOTE */}

                  {item.lote && (
                    <p
                      className="av-info-item"
                    >
                      Lote: {item.lote}
                    </p>
                  )}

                  {/* VALIDADE */}

                  {item.validade && (
                    <p
                      className="av-info-item"
                    >
                      Validade:{' '}

                      {dataBR(
                        item.validade
                      )}
                    </p>
                  )}

                  {/* PRAZO DE VALIDADE */}

                  {item.diasRestantes !==
                    undefined && (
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

                  {/* LOCAL DE ARMAZENAMENTO */}

                  {item.locais &&
                    item.locais.length > 0 && (
                      <p
                        className="av-info-item"
                      >
                        Local:{' '}

                        {item.locais.join(' · ')}
                      </p>
                    )}

                  {/* GÊNERO INATIVO */}

                  {item.situacao === 'INATIVO' && (
                    <p
                      className="av-info-item"
                    >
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
