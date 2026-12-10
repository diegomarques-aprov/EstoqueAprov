'use client';

import { useState } from 'react';

type Row = {
  id: string;
  genero: string;
  classe: string;
  unidade: string;
  local: string;
  localId: string;
  lote: string | null;
  quantidade: number;
};

type Local = {
  id: string;
  nome: string;
};

type S = {
  id: string;
  numero: number;
  classe: string;
  destino: string;
  data: string;
  cancelada: boolean;
  itens: {
    generoId: string;
    genero: string;
    unidade: string;
    quantidade: number;
  }[];
};

type SendFunction = (
  url: string,
  data: Record<string, unknown>
) => Promise<void>;

type GeneroConsolidado = {
  chave: string;
  genero: string;
  classe: string;
  unidade: string;
  quantidade: number;
};

const estiloOperacao = {
  background: '#0c1811',
  border: '1px solid #284334',
  borderRadius: '14px',
  padding: '16px',
  marginTop: '16px',
};

const estiloInfo = {
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '11px',
  padding: '12px',
  marginBottom: '14px',
};

const tabs = [
  { id: 'transferencia', nome: 'Transferência', icone: '↔' },
  { id: 'devolucao', nome: 'Devolução', icone: '↩' },
  { id: 'perda', nome: 'Perda / Descarte', icone: '⚠' },
  { id: 'correcao', nome: 'Correção', icone: '±' },
  { id: 'cancelamento', nome: 'Cancelar saída', icone: '×' },
];

function chaveGenero(row: Row) {
  return `${row.genero}|||${row.classe}|||${row.unidade}`;
}

function consolidarGeneros(rows: Row[]): GeneroConsolidado[] {
  return Array.from(
    rows
      .reduce((mapa, row) => {
        const chave = chaveGenero(row);
        const atual = mapa.get(chave);

        if (atual) {
          atual.quantidade += Number(row.quantidade);
        } else {
          mapa.set(chave, {
            chave,
            genero: row.genero,
            classe: row.classe,
            unidade: row.unidade,
            quantidade: Number(row.quantidade),
          });
        }

        return mapa;
      }, new Map<string, GeneroConsolidado>())
      .values()
  ).sort((a, b) =>
    a.genero.localeCompare(b.genero, 'pt-BR')
  );
}

function formatarQuantidade(valor: number) {
  return valor.toLocaleString('pt-BR', {
    maximumFractionDigits: 3,
  });
}

function formatarData(valor: string) {
  if (!valor) return '';

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return '';
  }

  return data.toLocaleDateString('pt-BR');
}

function formatarDestino(valor: string) {
  return valor
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letra) => letra.toUpperCase());
}

export default function AjustesClient({
  rows,
  saidas,
  locais,
}: {
  rows: Row[];
  saidas: S[];
  locais: Local[];
}) {
  const [tab, setTab] = useState('transferencia');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(
    url: string,
    data: Record<string, unknown>
  ) {
    setBusy(true);
    setMsg('');

    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const j = await r.json();

      setMsg(
        r.ok
          ? 'Operação registrada com sucesso.'
          : j.error || 'Não foi possível concluir.'
      );

      if (r.ok) {
        setTimeout(() => location.reload(), 700);
      }
    } catch {
      setMsg('Não foi possível concluir.');
    } finally {
      setBusy(false);
    }
  }

  const active = rows.filter(
    (r) => Number(r.quantidade) > 0
  );

  return (
    <div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(135px, 1fr))',
          gap: '8px',
        }}
      >
        {tabs.map((item) => {
          const ativo = tab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setMsg('');
              }}
              style={{
                minHeight: '64px',
                padding: '9px 8px',
                borderRadius: '12px',
                border: ativo
                  ? '1px solid #2b8a57'
                  : '1px solid #355143',
                background: ativo
                  ? '#2b8a57'
                  : '#0c1811',
                color: '#eef7f1',
                cursor: 'pointer',
                fontWeight: 700,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              <span
                style={{
                  fontSize: '20px',
                  lineHeight: 1,
                }}
              >
                {item.icone}
              </span>

              <span
                style={{
                  fontSize: '13px',
                  lineHeight: 1.2,
                  textAlign: 'center',
                }}
              >
                {item.nome}
              </span>
            </button>
          );
        })}
      </div>

      {msg && (
        <div
          className={
            msg.includes('sucesso')
              ? 'success'
              : 'error'
          }
          style={{ marginTop: '14px' }}
        >
          <strong>{msg}</strong>
        </div>
      )}

      {tab === 'transferencia' && (
        <Transfer
          rows={active}
          locais={locais}
          send={send}
          busy={busy}
        />
      )}

      {tab === 'devolucao' && (
        <Devolucao
          saidas={saidas.filter((s) => !s.cancelada)}
          send={send}
          busy={busy}
        />
      )}

      {tab === 'perda' && (
        <Perda
          rows={active}
          send={send}
          busy={busy}
        />
      )}

      {tab === 'correcao' && (
        <Correcao
          rows={rows}
          send={send}
          busy={busy}
        />
      )}

      {tab === 'cancelamento' && (
        <Cancel
          saidas={saidas.filter((s) => !s.cancelada)}
          send={send}
          busy={busy}
        />
      )}
    </div>
  );
}

function GeneroSelect({
  rows,
  value,
  onChange,
}: {
  rows: Row[];
  value: string;
  onChange: (chave: string) => void;
}) {
  const generos = consolidarGeneros(rows);

  return (
    <label>
      Gênero / estoque

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">
          Selecione o gênero
        </option>

        {generos.map((g) => (
          <option
            key={g.chave}
            value={g.chave}
          >
            {g.genero} ·{' '}
            {formatarQuantidade(g.quantidade)}{' '}
            {g.unidade}
          </option>
        ))}
      </select>
    </label>
  );
}

function EstoqueFisicoSelect({
  rows,
  value,
  onChange,
}: {
  rows: Row[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <label>
      Local / estoque físico

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">
          Selecione o local do material
        </option>

        {rows.map((r) => (
          <option
            key={r.id}
            value={r.id}
          >
            {r.local}
            {r.lote ? ` · lote ${r.lote}` : ''}
            {' · '}
            {formatarQuantidade(Number(r.quantidade))}{' '}
            {r.unidade}
          </option>
        ))}
      </select>
    </label>
  );
}

function Transfer({
  rows,
  locais,
  send,
  busy,
}: {
  rows: Row[];
  locais: Local[];
  send: SendFunction;
  busy: boolean;
}) {
  const [generoChave, setGeneroChave] = useState('');
  const [id, setId] = useState('');
  const [dest, setDest] = useState('');
  const [q, setQ] = useState('');
  const [obs, setObs] = useState('');

  const generos = consolidarGeneros(rows);

  const generoSelecionado =
    generos.find((g) => g.chave === generoChave);

  const estoquesDoGenero =
    generoChave
      ? rows.filter(
          (r) => chaveGenero(r) === generoChave
        )
      : [];

  const estoqueSelecionado =
    rows.find((r) => r.id === id);

  const locaisDestino =
    estoqueSelecionado
      ? locais.filter(
          (local) =>
            local.id !== estoqueSelecionado.localId
        )
      : locais;

  return (
    <section style={estiloOperacao}>
      <CabecalhoOperacao
        icone="↔"
        titulo="Transferência interna"
        descricao="Mova um gênero entre locais de armazenamento sem alterar o estoque total."
      />

      <div style={estiloInfo}>
        <div
          className="muted"
          style={{ fontSize: '13px' }}
        >
          A transferência altera somente a localização física do
          material. Primeiro selecione o gênero e depois informe de
          qual local o material será transferido.
        </div>
      </div>

      <GeneroSelect
        rows={rows}
        value={generoChave}
        onChange={(valor) => {
          setGeneroChave(valor);
          setId('');
          setDest('');
          setQ('');
        }}
      />

      {generoSelecionado && (
        <div style={estiloInfo}>
          <strong>{generoSelecionado.genero}</strong>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '12px',
              marginTop: '6px',
            }}
          >
            <span className="muted">
              {generoSelecionado.classe} · Saldo total atual
            </span>

            <strong>
              {formatarQuantidade(
                generoSelecionado.quantidade
              )}{' '}
              {generoSelecionado.unidade}
            </strong>
          </div>
        </div>
      )}

      {generoSelecionado && (
        <EstoqueFisicoSelect
          rows={estoquesDoGenero}
          value={id}
          onChange={(valor) => {
            setId(valor);
            setDest('');
            setQ('');
          }}
        />
      )}

      {estoqueSelecionado && (
        <ResumoEstoque row={estoqueSelecionado} />
      )}

      <label>
        Local de destino

        <select
          value={dest}
          onChange={(e) => setDest(e.target.value)}
          disabled={!estoqueSelecionado}
        >
          <option value="">
            Selecione o local
          </option>

          {locaisDestino.map((r) => (
            <option
              key={r.id}
              value={r.id}
            >
              {r.nome}
            </option>
          ))}
        </select>
      </label>

      <label>
        Quantidade

        <input
          placeholder="0"
          type="number"
          min="0"
          step="0.001"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          disabled={!estoqueSelecionado}
        />
      </label>

      <label>
        Observação

        <input
          placeholder="Observação opcional"
          value={obs}
          onChange={(e) => setObs(e.target.value)}
        />
      </label>

      <button
        className="btn"
        style={{ width: '100%' }}
        disabled={
          busy ||
          !id ||
          !dest ||
          !q ||
          Number(q) <= 0 ||
          (estoqueSelecionado
            ? Number(q) >
              Number(estoqueSelecionado.quantidade)
            : true)
        }
        onClick={() =>
          send('/api/transferencias', {
            estoqueId: id,
            localDestinoId: dest,
            quantidade: Number(q),
            observacao: obs,
          })
        }
      >
        {busy
          ? 'Registrando...'
          : 'Confirmar transferência'}
      </button>
    </section>
  );
}

function Perda({
  rows,
  send,
  busy,
}: {
  rows: Row[];
  send: SendFunction;
  busy: boolean;
}) {
  const [generoChave, setGeneroChave] = useState('');
  const [id, setId] = useState('');
  const [q, setQ] = useState('');
  const [m, setM] = useState('');

  const generos = consolidarGeneros(rows);

  const generoSelecionado =
    generos.find((g) => g.chave === generoChave);

  const estoquesDoGenero =
    generoChave
      ? rows.filter(
          (r) => chaveGenero(r) === generoChave
        )
      : [];

  const estoqueSelecionado =
    rows.find((r) => r.id === id);

  return (
    <section style={estiloOperacao}>
      <CabecalhoOperacao
        icone="⚠"
        titulo="Perda / Descarte"
        descricao="Registre materiais perdidos, inutilizados ou descartados."
      />

      <div style={estiloInfo}>
        <div
          className="muted"
          style={{ fontSize: '13px' }}
        >
          Primeiro selecione o gênero. O saldo apresentado corresponde
          ao total existente. Depois informe em qual local estava o
          material perdido ou descartado.
        </div>
      </div>

      <GeneroSelect
        rows={rows}
        value={generoChave}
        onChange={(valor) => {
          setGeneroChave(valor);
          setId('');
          setQ('');
        }}
      />

      {generoSelecionado && (
        <div style={estiloInfo}>
          <strong>{generoSelecionado.genero}</strong>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '12px',
              marginTop: '6px',
            }}
          >
            <span className="muted">
              {generoSelecionado.classe} · Saldo total atual
            </span>

            <strong>
              {formatarQuantidade(
                generoSelecionado.quantidade
              )}{' '}
              {generoSelecionado.unidade}
            </strong>
          </div>
        </div>
      )}

      {generoSelecionado && (
        <EstoqueFisicoSelect
          rows={estoquesDoGenero}
          value={id}
          onChange={(valor) => {
            setId(valor);
            setQ('');
          }}
        />
      )}

      {estoqueSelecionado && (
        <ResumoEstoque row={estoqueSelecionado} />
      )}

      <label>
        Quantidade da perda

        <input
          type="number"
          min="0"
          step="0.001"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          disabled={!estoqueSelecionado}
        />
      </label>

      <label>
        Motivo

        <textarea
          value={m}
          onChange={(e) => setM(e.target.value)}
        />
      </label>

      <button
        className="btn"
        style={{ width: '100%' }}
        disabled={
          busy ||
          !id ||
          !q ||
          Number(q) <= 0 ||
          m.trim().length < 3 ||
          (estoqueSelecionado
            ? Number(q) >
              Number(estoqueSelecionado.quantidade)
            : true)
        }
        onClick={() =>
          send('/api/perdas', {
            estoqueId: id,
            quantidade: Number(q),
            motivo: m.trim(),
          })
        }
      >
        {busy
          ? 'Registrando...'
          : 'Confirmar perda / descarte'}
      </button>
    </section>
  );
}

function Correcao({
  rows,
  send,
  busy,
}: {
  rows: Row[];
  send: SendFunction;
  busy: boolean;
}) {
  const [chave, setChave] = useState('');
  const [q, setQ] = useState('');
  const [m, setM] = useState('');

  const generos = consolidarGeneros(rows);

  const selecionado =
    generos.find((g) => g.chave === chave);

  return (
    <section style={estiloOperacao}>
      <CabecalhoOperacao
        icone="±"
        titulo="Correção de estoque"
        descricao="Corrija diferenças entre o saldo registrado e o estoque físico."
      />

      <div style={estiloInfo}>
        <strong>Como lançar</strong>

        <div
          className="muted"
          style={{
            fontSize: '13px',
            marginTop: '4px',
          }}
        >
          O saldo abaixo é o total atual do gênero. Use valor positivo
          para acrescentar e negativo para reduzir. O histórico será
          preservado.
        </div>
      </div>

      <GeneroSelect
        rows={rows}
        value={chave}
        onChange={(valor) => {
          setChave(valor);
          setQ('');
        }}
      />

      {selecionado && (
        <div style={estiloInfo}>
          <strong>{selecionado.genero}</strong>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '12px',
              marginTop: '6px',
            }}
          >
            <span className="muted">
              {selecionado.classe} · Saldo total atual
            </span>

            <strong>
              {formatarQuantidade(selecionado.quantidade)}{' '}
              {selecionado.unidade}
            </strong>
          </div>
        </div>
      )}

      <label>
        Valor do ajuste

        <input
          placeholder="Ex.: -5 ou 3"
          type="number"
          step="0.001"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>

      <label>
        Motivo

        <textarea
          placeholder="Informe o motivo da correção"
          value={m}
          onChange={(e) => setM(e.target.value)}
        />
      </label>

      <button
        className="btn"
        style={{ width: '100%' }}
        disabled={
          busy ||
          !selecionado ||
          !q ||
          Number(q) === 0 ||
          m.trim().length < 3
        }
        onClick={() => {
          if (!selecionado) return;

          send('/api/correcoes', {
            genero: selecionado.genero,
            classe: selecionado.classe,
            unidade: selecionado.unidade,
            ajuste: Number(q),
            motivo: m.trim(),
          });
        }}
      >
        {busy
          ? 'Registrando...'
          : 'Confirmar correção'}
      </button>
    </section>
  );
}

function Devolucao({
  saidas,
  send,
  busy,
}: {
  saidas: S[];
  send: SendFunction;
  busy: boolean;
}) {
  const [gid, setGid] = useState('');
  const [sid, setSid] = useState('');
  const [q, setQ] = useState('');
  const [m, setM] = useState('');

  const generos = Array.from(
    saidas
      .flatMap((saida) =>
        saida.itens.map((item) => ({
          generoId: item.generoId,
          genero: item.genero,
          unidade: item.unidade,
        }))
      )
      .reduce(
        (
          mapa,
          item
        ) => {
          if (!mapa.has(item.generoId)) {
            mapa.set(item.generoId, item);
          }

          return mapa;
        },
        new Map<
          string,
          {
            generoId: string;
            genero: string;
            unidade: string;
          }
        >()
      )
      .values()
  ).sort((a, b) =>
    a.genero.localeCompare(b.genero, 'pt-BR')
  );

  const generoSelecionado =
    generos.find(
      (genero) => genero.generoId === gid
    );

  const saidasDoGenero = gid
    ? saidas
        .filter((saida) =>
          saida.itens.some(
            (item) => item.generoId === gid
          )
        )
        .sort((a, b) => {
          const dataA = new Date(a.data).getTime();
          const dataB = new Date(b.data).getTime();

          if (
            !Number.isNaN(dataA) &&
            !Number.isNaN(dataB) &&
            dataA !== dataB
          ) {
            return dataB - dataA;
          }

          return b.numero - a.numero;
        })
    : [];

  const saidaSelecionada =
    saidasDoGenero.find(
      (saida) => saida.id === sid
    );

  const itemSelecionado =
    saidaSelecionada?.itens.find(
      (item) => item.generoId === gid
    );

  return (
    <section style={estiloOperacao}>
      <CabecalhoOperacao
        icone="↩"
        titulo="Devolução ao depósito"
        descricao="Registre o retorno ao estoque de material anteriormente liberado."
      />

      <div style={estiloInfo}>
        <div
          className="muted"
          style={{ fontSize: '13px' }}
        >
          Primeiro selecione o gênero que será devolvido. Depois serão
          exibidas somente as saídas em que esse gênero foi liberado.
        </div>
      </div>

      <label>
        Gênero a devolver

        <select
          value={gid}
          onChange={(e) => {
            setGid(e.target.value);
            setSid('');
            setQ('');
          }}
        >
          <option value="">
            Selecione o gênero
          </option>

          {generos.map((genero) => (
            <option
              key={genero.generoId}
              value={genero.generoId}
            >
              {genero.genero} · {genero.unidade}
            </option>
          ))}
        </select>
      </label>

      {generoSelecionado && (
        <label>
          Saída original

          <select
            value={sid}
            onChange={(e) => {
              setSid(e.target.value);
              setQ('');
            }}
          >
            <option value="">
              Selecione a saída
            </option>

            {saidasDoGenero.map((saida) => {
              const item = saida.itens.find(
                (i) => i.generoId === gid
              );

              return (
                <option
                  key={saida.id}
                  value={saida.id}
                >
                  Saída {saida.numero}
                  {formatarData(saida.data)
                    ? ` · ${formatarData(saida.data)}`
                    : ''}
                  {' · '}
                  {formatarDestino(saida.destino)}
                  {' · '}
                  liberado{' '}
                  {formatarQuantidade(
                    Number(item?.quantidade || 0)
                  )}{' '}
                  {item?.unidade || generoSelecionado.unidade}
                </option>
              );
            })}
          </select>
        </label>
      )}

      {generoSelecionado &&
        saidasDoGenero.length === 0 && (
          <div style={estiloInfo}>
            <strong>
              Nenhuma saída encontrada para este gênero.
            </strong>
          </div>
        )}

      {saidaSelecionada && itemSelecionado && (
        <div style={estiloInfo}>
          <strong>
            {itemSelecionado.genero}
          </strong>

          <div
            style={{
              marginTop: '6px',
            }}
          >
            <span className="muted">
              Saída {saidaSelecionada.numero}
              {formatarData(saidaSelecionada.data)
                ? ` · ${formatarData(saidaSelecionada.data)}`
                : ''}
              {' · '}
              {formatarDestino(
                saidaSelecionada.destino
              )}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '12px',
              marginTop: '8px',
            }}
          >
            <span className="muted">
              Quantidade liberada
            </span>

            <strong>
              {formatarQuantidade(
                Number(itemSelecionado.quantidade)
              )}{' '}
              {itemSelecionado.unidade}
            </strong>
          </div>
        </div>
      )}

      <label>
        Quantidade devolvida

        <input
          type="number"
          min="0"
          step="0.001"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          disabled={!itemSelecionado}
        />
      </label>

      <label>
        Motivo / observação

        <input
          placeholder="Observação opcional"
          value={m}
          onChange={(e) => setM(e.target.value)}
        />
      </label>

      <button
        className="btn"
        style={{ width: '100%' }}
        disabled={
          busy ||
          !sid ||
          !gid ||
          !q ||
          Number(q) <= 0 ||
          (itemSelecionado
            ? Number(q) >
              Number(itemSelecionado.quantidade)
            : true)
        }
        onClick={() =>
          send('/api/devolucoes', {
            saidaId: sid,
            generoId: gid,
            quantidade: Number(q),
            motivo: m.trim(),
          })
        }
      >
        {busy
          ? 'Registrando...'
          : 'Registrar devolução'}
      </button>
    </section>
  );
}

function Cancel({
  saidas,
  send,
  busy,
}: {
  saidas: S[];
  send: SendFunction;
  busy: boolean;
}) {
  const [sid, setSid] = useState('');
  const [m, setM] = useState('');

  return (
    <section style={estiloOperacao}>
      <CabecalhoOperacao
        icone="×"
        titulo="Cancelar saída confirmada"
        descricao="Cancele uma saída mantendo todo o registro para auditoria."
      />

      <label>
        Saída

        <select
          value={sid}
          onChange={(e) => setSid(e.target.value)}
        >
          <option value="">
            Selecione a saída
          </option>

          {saidas.map((s) => (
            <option
              key={s.id}
              value={s.id}
            >
              Saída {s.numero} ·{' '}
              {s.classe} ·{' '}
              {formatarDestino(s.destino)}
            </option>
          ))}
        </select>
      </label>

      <label>
        Motivo do cancelamento

        <textarea
          value={m}
          onChange={(e) => setM(e.target.value)}
        />
      </label>

      <button
        className="btn"
        style={{ width: '100%' }}
        disabled={
          busy ||
          !sid ||
          m.trim().length < 3
        }
        onClick={() =>
          send('/api/cancelamentos', {
            saidaId: sid,
            motivo: m.trim(),
          })
        }
      >
        {busy
          ? 'Cancelando...'
          : 'Confirmar cancelamento'}
      </button>
    </section>
  );
}

function CabecalhoOperacao({
  icone,
  titulo,
  descricao,
}: {
  icone: string;
  titulo: string;
  descricao: string;
}) {
  return (
    <div
      style={{
        marginBottom: '14px',
      }}
    >
      <strong
        style={{ fontSize: '17px' }}
      >
        {icone} {titulo}
      </strong>

      <div
        className="muted"
        style={{
          marginTop: '4px',
          fontSize: '13px',
        }}
      >
        {descricao}
      </div>
    </div>
  );
}

function ResumoEstoque({
  row,
}: {
  row: Row;
}) {
  return (
    <div style={estiloInfo}>
      <strong>{row.genero}</strong>

      <div
        className="muted"
        style={{ marginTop: '5px' }}
      >
        {row.classe} · {row.local}
        {row.lote
          ? ` · lote ${row.lote}`
          : ''}
      </div>

      <strong>
        {formatarQuantidade(
          Number(row.quantidade)
        )}{' '}
        {row.unidade}
      </strong>
    </div>
  );
}
