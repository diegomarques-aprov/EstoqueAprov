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

  const active = rows.filter((r) => r.quantidade > 0);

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
              <span style={{ fontSize: '20px', lineHeight: 1 }}>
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

function StockSelect({
  rows,
  onChange,
}: {
  rows: Row[];
  onChange: (id: string) => void;
}) {
  return (
    <label>
      Gênero / estoque

      <select
        onChange={(e) => onChange(e.target.value)}
        defaultValue=""
      >
        <option value="" disabled>
          Selecione o estoque
        </option>

        {rows.map((r) => (
          <option key={r.id} value={r.id}>
            {r.genero} ·{' '}
            {r.quantidade.toLocaleString('pt-BR')}{' '}
            {r.unidade} · {r.local}
            {r.lote ? ' · lote ' + r.lote : ''}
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
  const [id, setId] = useState('');
  const [dest, setDest] = useState('');
  const [q, setQ] = useState('');
  const [obs, setObs] = useState('');

  const selecionado = rows.find((r) => r.id === id);

  return (
    <section style={estiloOperacao}>
      <CabecalhoOperacao
        icone="↔"
        titulo="Transferência interna"
        descricao="Mova um gênero entre locais de armazenamento sem alterar o estoque total."
      />

      <div style={estiloInfo}>
        <div className="muted" style={{ fontSize: '13px' }}>
          A transferência altera somente a localização física do material.
        </div>
      </div>

      <StockSelect
        rows={rows}
        onChange={(valor) => {
          setId(valor);
          setDest('');
        }}
      />

      {selecionado && <ResumoEstoque row={selecionado} />}

      <label>
        Local de destino
        <select
          value={dest}
          onChange={(e) => setDest(e.target.value)}
        >
          <option value="">Selecione o local</option>
          {locais.map((r) => (
            <option key={r.id} value={r.id}>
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
        disabled={busy || !id || !dest || !q}
        onClick={() =>
          send('/api/transferencias', {
            estoqueId: id,
            localDestinoId: dest,
            quantidade: Number(q),
            observacao: obs,
          })
        }
      >
        {busy ? 'Registrando...' : 'Confirmar transferência'}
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
  const [id, setId] = useState('');
  const [q, setQ] = useState('');
  const [m, setM] = useState('');

  const selecionado = rows.find((r) => r.id === id);

  return (
    <section style={estiloOperacao}>
      <CabecalhoOperacao
        icone="⚠"
        titulo="Perda / Descarte"
        descricao="Registre materiais perdidos, inutilizados ou descartados."
      />

      <StockSelect rows={rows} onChange={setId} />

      {selecionado && <ResumoEstoque row={selecionado} />}

      <label>
        Quantidade da perda
        <input
          type="number"
          min="0"
          step="0.001"
          value={q}
          onChange={(e) => setQ(e.target.value)}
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
        disabled={busy || !id || !q || m.length < 3}
        onClick={() =>
          send('/api/perdas', {
            estoqueId: id,
            quantidade: Number(q),
            motivo: m,
          })
        }
      >
        {busy ? 'Registrando...' : 'Confirmar perda / descarte'}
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

  const generos = Array.from(
    rows
      .reduce((mapa, row) => {
        const key = `${row.genero}|||${row.classe}|||${row.unidade}`;

        const atual = mapa.get(key);

        if (atual) {
          atual.quantidade += Number(row.quantidade);
        } else {
          mapa.set(key, {
            chave: key,
            genero: row.genero,
            classe: row.classe,
            unidade: row.unidade,
            quantidade: Number(row.quantidade),
          });
        }

        return mapa;
      }, new Map<
        string,
        {
          chave: string;
          genero: string;
          classe: string;
          unidade: string;
          quantidade: number;
        }
      >())
      .values()
  ).sort((a, b) =>
    a.genero.localeCompare(b.genero, 'pt-BR')
  );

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
          style={{ fontSize: '13px', marginTop: '4px' }}
        >
          O saldo abaixo é o total atual do gênero. Use valor positivo
          para acrescentar e negativo para reduzir. O histórico será
          preservado.
        </div>
      </div>

      <label>
        Gênero / estoque
        <select
          value={chave}
          onChange={(e) => {
            setChave(e.target.value);
            setQ('');
          }}
        >
          <option value="">Selecione o gênero</option>

          {generos.map((g) => (
            <option key={g.chave} value={g.chave}>
              {g.genero} ·{' '}
              {g.quantidade.toLocaleString('pt-BR', {
                maximumFractionDigits: 3,
              })}{' '}
              {g.unidade}
            </option>
          ))}
        </select>
      </label>

      {selecionado && (
        <div style={estiloInfo}>
          <strong>{selecionado.genero}</strong>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: '6px',
            }}
          >
            <span className="muted">
              {selecionado.classe} · Saldo total atual
            </span>

            <strong>
              {selecionado.quantidade.toLocaleString('pt-BR', {
                maximumFractionDigits: 3,
              })}{' '}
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
        {busy ? 'Registrando...' : 'Confirmar correção'}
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
  const [sid, setSid] = useState('');
  const [gid, setGid] = useState('');
  const [q, setQ] = useState('');
  const [m, setM] = useState('');

  const s = saidas.find((x) => x.id === sid);
  const item = s?.itens.find((i) => i.generoId === gid);

  return (
    <section style={estiloOperacao}>
      <CabecalhoOperacao
        icone="↩"
        titulo="Devolução ao depósito"
        descricao="Registre o retorno ao estoque de material anteriormente liberado."
      />

      <label>
        Saída original
        <select
          value={sid}
          onChange={(e) => {
            setSid(e.target.value);
            setGid('');
          }}
        >
          <option value="">Selecione a saída original</option>

          {saidas.map((saida) => (
            <option key={saida.id} value={saida.id}>
              Saída {saida.numero} · {saida.classe} · {saida.destino}
            </option>
          ))}
        </select>
      </label>

      {s && (
        <label>
          Gênero devolvido
          <select
            value={gid}
            onChange={(e) => setGid(e.target.value)}
          >
            <option value="">Selecione o gênero</option>

            {s.itens.map((i) => (
              <option key={i.generoId} value={i.generoId}>
                {i.genero} · liberado {i.quantidade.toLocaleString('pt-BR')}{' '}
                {i.unidade}
              </option>
            ))}
          </select>
        </label>
      )}

      {item && (
        <div style={estiloInfo}>
          Quantidade liberada:{' '}
          <strong>
            {item.quantidade.toLocaleString('pt-BR')} {item.unidade}
          </strong>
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
        />
      </label>

      <label>
        Motivo / observação
        <input value={m} onChange={(e) => setM(e.target.value)} />
      </label>

      <button
        className="btn"
        style={{ width: '100%' }}
        disabled={busy || !sid || !gid || !q}
        onClick={() =>
          send('/api/devolucoes', {
            saidaId: sid,
            generoId: gid,
            quantidade: Number(q),
            motivo: m,
          })
        }
      >
        {busy ? 'Registrando...' : 'Registrar devolução'}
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
          <option value="">Selecione a saída</option>

          {saidas.map((s) => (
            <option key={s.id} value={s.id}>
              Saída {s.numero} · {s.classe} · {s.destino}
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
        disabled={busy || !sid || m.length < 3}
        onClick={() =>
          send('/api/cancelamentos', {
            saidaId: sid,
            motivo: m,
          })
        }
      >
        {busy ? 'Cancelando...' : 'Confirmar cancelamento'}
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
    <div style={{ marginBottom: '14px' }}>
      <strong style={{ fontSize: '17px' }}>
        {icone} {titulo}
      </strong>

      <div
        className="muted"
        style={{ marginTop: '4px', fontSize: '13px' }}
      >
        {descricao}
      </div>
    </div>
  );
}

function ResumoEstoque({ row }: { row: Row }) {
  return (
    <div style={estiloInfo}>
      <strong>{row.genero}</strong>

      <div className="muted" style={{ marginTop: '5px' }}>
        {row.classe} · {row.local}
        {row.lote ? ` · lote ${row.lote}` : ''}
      </div>

      <strong>
        {row.quantidade.toLocaleString('pt-BR')} {row.unidade}
      </strong>
    </div>
  );
}
