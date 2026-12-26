'use client';

import { useState } from 'react';

type TutorialProps = {
  id: string;
  icone: string;
  titulo: string;
  subtitulo: string;
  children: React.ReactNode;
};

function Tutorial({
  id,
  icone,
  titulo,
  subtitulo,
  children,
}: TutorialProps) {
  const [aberto, setAberto] = useState(false);

  return (
    <article
      style={{
        overflow: 'hidden',
        borderRadius: '16px',
        background: 'rgba(255, 250, 238, .76)',
        border: '1px solid rgba(92, 62, 32, .18)',
        boxShadow: '0 5px 16px rgba(73, 48, 27, .08)',
      }}
    >
      <button
        type="button"
        onClick={() => setAberto(!aberto)}
        aria-expanded={aberto}
        aria-controls={`tutorial-${id}`}
        style={{
          width: '100%',
          padding: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          border: 0,
          background: 'transparent',
          color: '#20352a',
          textAlign: 'left',
          cursor: 'pointer',
        }}
      >
        <div
          style={{
            width: '42px',
            height: '42px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '12px',
            background: 'rgba(55, 86, 61, .10)',
            border: '1px solid rgba(55, 86, 61, .15)',
            fontSize: '21px',
          }}
        >
          {icone}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <strong
            style={{
              display: 'block',
              fontSize: '17px',
              color: '#173b2a',
            }}
          >
            {titulo}
          </strong>

          <span
            style={{
              display: 'block',
              marginTop: '3px',
              fontSize: '14px',
              lineHeight: 1.4,
              color: '#6a5a46',
            }}
          >
            {subtitulo}
          </span>
        </div>

        <span
          aria-hidden="true"
          style={{
            flexShrink: 0,
            fontSize: '18px',
            fontWeight: 900,
            color: '#79562f',
            transform: aberto ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform .2s ease',
          }}
        >
          ⌄
        </span>
      </button>

      {aberto && (
        <div
          id={`tutorial-${id}`}
          style={{
            padding: '0 18px 20px',
            borderTop: '1px solid rgba(92, 62, 32, .12)',
          }}
        >
          {children}
        </div>
      )}
    </article>
  );
}

function Titulo({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <h4
      style={{
        margin: '18px 0 7px',
        fontSize: '16px',
        color: '#173b2a',
      }}
    >
      {children}
    </h4>
  );
}

function Texto({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <p
      style={{
        margin: 0,
        fontSize: '15px',
        lineHeight: 1.65,
        color: '#4e493e',
        textAlign: 'justify',
      }}
    >
      {children}
    </p>
  );
}

function Passos({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ol
      style={{
        margin: '8px 0 0',
        paddingLeft: '22px',
        color: '#4e493e',
        fontSize: '15px',
        lineHeight: 1.7,
      }}
    >
      {children}
    </ol>
  );
}

function Aviso({
  children,
  tipo = 'atencao',
}: {
  children: React.ReactNode;
  tipo?: 'atencao' | 'informacao';
}) {
  const informacao = tipo === 'informacao';

  return (
    <div
      style={{
        marginTop: '14px',
        padding: '12px 13px',
        borderRadius: '11px',
        background: informacao
          ? 'rgba(55, 86, 61, .08)'
          : 'rgba(167, 121, 61, .10)',
        border: informacao
          ? '1px solid rgba(55, 86, 61, .20)'
          : '1px solid rgba(167, 121, 61, .28)',
        color: '#4e493e',
        fontSize: '14px',
        lineHeight: 1.55,
      }}
    >
      <strong
        style={{
          color: informacao ? '#294735' : '#79562f',
        }}
      >
        {informacao ? 'ℹ Informação: ' : '⚠ Atenção: '}
      </strong>

      {children}
    </div>
  );
}

function Quadro({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        marginTop: '8px',
        padding: '11px 12px',
        borderRadius: '11px',
        background: 'rgba(55, 86, 61, .07)',
        border: '1px solid rgba(55, 86, 61, .17)',
        color: '#4e493e',
        fontSize: '14px',
        lineHeight: 1.55,
      }}
    >
      <strong style={{ color: '#294735' }}>
        {titulo}
      </strong>

      <br />

      {children}
    </div>
  );
}

export default function ManualEstoqueAprov() {
  return (
    <section
      style={{
        marginTop: '16px',
        marginBottom: '24px',
        padding: '22px',
        borderRadius: '20px',
        background: 'rgba(247, 236, 213, .58)',
        border: '1px solid rgba(92, 62, 32, .20)',
        boxShadow: '0 8px 24px rgba(73, 48, 27, .12)',
      }}
    >
      <div
        style={{
          marginBottom: '18px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '52px',
            height: '52px',
            margin: '0 auto 11px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '15px',
            background: '#294735',
            color: '#f4d79d',
            fontSize: '25px',
          }}
        >
          📖
        </div>

        <h2
          style={{
            margin: 0,
            color: '#173b2a',
            fontSize: '21px',
          }}
        >
          Manual de utilização
        </h2>

        <p
          style={{
            maxWidth: '580px',
            margin: '8px auto 0',
            color: '#5f513f',
            fontSize: '15px',
            lineHeight: 1.55,
          }}
        >
          Consulte o procedimento desejado para entender sua finalidade,
          forma correta de utilização e os principais cuidados durante
          a operação do Estoque Aprov.
        </p>
      </div>

      <div
        style={{
          marginBottom: '10px',
          color: '#79562f',
          fontSize: '12px',
          fontWeight: 900,
          textTransform: 'uppercase',
          letterSpacing: '1.2px',
        }}
      >
        Operação e administração
      </div>

      <div
        style={{
          display: 'grid',
          gap: '10px',
        }}
      >
        {/* 1. PAINEL DE AVISOS */}

        <Tutorial
          id="painel-avisos"
          icone="⚠"
          titulo="Painel de Avisos"
          subtitulo="Alertas, pendências e lembretes operacionais."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            O Painel de Avisos reúne situações que podem exigir
            providência durante a rotina do Aprovisionamento. A consulta
            diária ajuda a identificar pendências antes que elas afetem
            o controle do estoque ou o planejamento.
          </Texto>

          <Titulo>O que pode aparecer</Titulo>

          <Passos>
            <li>Conferência diária dos gêneros FLV.</li>
            <li>Fechamentos diários ainda pendentes.</li>
            <li>Falta de registro do efetivo previsto para amanhã.</li>
            <li>Gêneros com saldo positivo abaixo do estoque mínimo.</li>
            <li>Gêneros ativos com estoque zerado.</li>
            <li>Lotes próximos da validade ou vencidos.</li>
            <li>Lembrete para o cardápio semanal.</li>
            <li>Lembrete mensal do QDAA entre os dias 23 e 25.</li>
          </Passos>

          <Titulo>Como utilizar</Titulo>

          <Passos>
            <li>
              Na tela inicial, abra o <strong>Painel de Avisos</strong>.
            </li>
            <li>Leia os alertas apresentados.</li>
            <li>Toque no botão de abertura do quadro desejado.</li>
            <li>Confira os gêneros separados entre QS e QR, sem precisar abrir os relatórios.</li>
            <li>
              Quando houver uma ação disponível, acesse o procedimento
              correspondente e regularize a situação.
            </li>
            <li>
              Consulte novamente o painel para acompanhar a atualização.
            </li>
          </Passos>

          <Titulo>Alertas de estoque</Titulo>

          <Quadro titulo="Prestes a acabar">
            Gêneros ativos com saldo positivo inferior ao estoque mínimo cadastrado.
          </Quadro>
          <Quadro titulo="Estoque zerado">
            Gêneros ativos sem saldo disponível.
          </Quadro>
          <Quadro titulo="A vencer">
            Lotes com saldo positivo e validade nos próximos 30 dias, incluindo o dia atual.
          </Quadro>
          <Quadro titulo="Vencidos">
            Lotes com saldo positivo cuja validade já passou.
          </Quadro>

          <Titulo>Conferência diária FLV</Titulo>
          <Passos>
            <li>Abra o quadro de conferência FLV no Painel de Avisos.</li>
            <li>Confira fisicamente as quantidades e condições dos hortifrutigranjeiros.</li>
            <li>Registre a observação necessária e confirme a conferência.</li>
            <li>Se houver divergência ou perda, utilize o procedimento correspondente em Devoluções e ajustes.</li>
          </Passos>
          <Aviso>
            A conferência não substitui o registro das movimentações de estoque.
          </Aviso>

          <Aviso tipo="informacao">
            Os avisos dependem dos registros existentes no sistema.
            Quanto mais atualizadas estiverem as informações, mais útil
            será o painel.
          </Aviso>
        </Tutorial>

        {/* 2. ESTOQUE INICIAL */}

        <Tutorial
          id="estoque-inicial"
          icone="📦"
          titulo="Estoque inicial"
          subtitulo="Implantação dos saldos existentes no depósito."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            O Estoque Inicial registra os materiais que já existem
            fisicamente no depósito quando o Estoque Aprov começa a ser
            utilizado. Ele serve para fazer o sistema partir do saldo
            real existente.
          </Texto>

          <Titulo>Antes de começar</Titulo>

          <Texto>
            O gênero, sua unidade de medida e o local de armazenamento
            precisam estar cadastrados. As exigências de lote e validade
            são determinadas pelas configurações do gênero.
          </Texto>

          <Titulo>Passo a passo</Titulo>

          <Passos>
            <li>Acesse <strong>Estoque inicial</strong>.</li>
            <li>Escolha a classe <strong>QS</strong> ou <strong>QR</strong>.</li>
            <li>Selecione o gênero.</li>
            <li>Confira sua unidade de medida.</li>
            <li>Selecione o local onde o material está armazenado.</li>
            <li>Informe a quantidade física existente.</li>
            <li>Informe lote e validade quando forem exigidos.</li>
            <li>Confira os dados e registre o saldo inicial.</li>
          </Passos>

          <Aviso>
            Estoque Inicial é procedimento de implantação. Depois disso,
            as novas entradas devem ser registradas em{' '}
            <strong>Novo recebimento</strong>.
          </Aviso>

          <Aviso tipo="informacao">
            Gêneros FLV configurados sem controle de lote não exigirão
            essa informação.
          </Aviso>
        </Tutorial>

        {/* 3. CONSULTAR ESTOQUE */}

        <Tutorial
          id="consultar-estoque"
          icone="🔎"
          titulo="Consultar estoque"
          subtitulo="Consulta consolidada dos saldos por gênero, separados em QS e QR."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            Permite verificar a quantidade total de cada gênero, mantendo
            a separação entre QS e QR. Cada gênero aparece uma única vez,
            com a soma dos saldos de seus locais e lotes, inclusive quando
            estiver zerado ou inativo.
          </Texto>

          <Titulo>Como consultar</Titulo>

          <Passos>
            <li>Acesse <strong>Consultar estoque</strong>.</li>
            <li>Escolha QS ou QR.</li>
            <li>Abra o grupo e a categoria ou utilize a busca pelo nome.</li>
            <li>Localize o gênero desejado.</li>
            <li>Confira o saldo total e a unidade de medida.</li>
            <li>Utilize os botões dos alertas para consultar estoque baixo,
              estoque zerado, lotes a vencer e vencidos.</li>
          </Passos>

          <Titulo>Consulta das datas de validade</Titulo>

          <Passos>
            <li>Acesse <strong>Consultar estoque</strong>.</li>
            <li>Selecione a classe QS ou QR desejada.</li>
            <li>Localize <strong>Consultar validades</strong> e toque no botão <strong>Ver</strong>.</li>
            <li>Utilize a busca pelo nome do gênero ou pelo lote.</li>
            <li>
              Escolha o filtro <strong>Todos</strong>, <strong>Vencidos</strong>,
              {' '}<strong>Até 30 dias</strong> ou <strong>Acima de 30 dias</strong>.
            </li>
            <li>Confira as datas de validade e os saldos dos lotes apresentados.</li>
          </Passos>

          <Aviso tipo="informacao">
            A consulta de validades apresenta os lotes com saldo em estoque
            e data de validade registrada. O filtro Todos inclui também os
            lotes cuja validade é superior a 30 dias.
          </Aviso>

          <Aviso tipo="informacao">
            A consulta consolidada não elimina o histórico das entradas,
            saídas, locais e lotes. A rastreabilidade permanece disponível
            nos registros e relatórios, e o controle PVPS continua aplicável.
          </Aviso>
          <Quadro titulo="Exemplo de saldo consolidado">
            Um gênero com 20 kg em um local e 30 kg em outro aparece com
            saldo total de 50 kg. Um recebimento de 10 kg eleva o saldo
            para 60 kg; uma saída de 5 kg reduz o saldo para 55 kg.
          </Quadro>
          <Aviso tipo="informacao">
            Gêneros inativos continuam visíveis na consulta para acompanhamento,
            sem que isso signifique autorização para novas movimentações.
          </Aviso>
        </Tutorial>

        {/* 4. NOVO RECEBIMENTO */}

        <Tutorial
          id="novo-recebimento"
          icone="↓"
          titulo="Novo recebimento"
          subtitulo="Entrada normal de gêneros QS ou QR."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            O recebimento registra a entrada física de novos materiais
            no depósito. Pode ser utilizado tanto para gêneros QS quanto
            QR.
          </Texto>

          <Titulo>Passo a passo</Titulo>

          <Passos>
            <li>Acesse <strong>Novo recebimento</strong>.</li>
            <li>Escolha QS ou QR.</li>
            <li>Informe a data do recebimento.</li>
            <li>Informe a origem do material.</li>
            <li>Informe documento e observação, quando houver.</li>
            <li>Selecione o gênero.</li>
            <li>Informe a quantidade recebida.</li>
            <li>Selecione o local de armazenamento.</li>
            <li>Informe lote e validade quando exigidos.</li>
            <li>
              Informe o valor unitário quando essa informação estiver
              disponível.
            </li>
            <li>
              Toque em <strong>+ Adicionar</strong> para incluir outros
              gêneros, se necessário. O novo item será apresentado na
              parte superior da relação.
            </li>
            <li>Revise todos os itens do recebimento e confirme.</li>
          </Passos>

          <Aviso>
            O estoque somente aumenta depois da confirmação do
            recebimento. Confira principalmente gênero, quantidade,
            lote, validade e local antes de confirmar.
          </Aviso>

          <Aviso tipo="informacao">
            Para QS, a origem pode identificar a Cadeia de Suprimento ou
            B Sup. Para QR, pode identificar o fornecedor ou a origem da
            aquisição. O registro é operacional e não constitui controle
            financeiro de QR.
          </Aviso>
        </Tutorial>

        {/* 5. SAÍDA DE GÊNEROS */}

        <Tutorial
          id="saida-generos"
          icone="↑"
          titulo="Saída de gêneros"
          subtitulo="Baixa dos materiais retirados do estoque."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            Registra a retirada física de gêneros do depósito para
            consumo ou utilização, reduzindo o saldo disponível.
          </Texto>

          <Titulo>Passo a passo</Titulo>

          <Passos>
            <li>Acesse <strong>Saída de gêneros</strong>.</li>
            <li>Escolha QS ou QR.</li>
            <li>Selecione o destino da saída.</li>
            <li>Confira a data.</li>
            <li>Selecione grupo, categoria e gênero.</li>
            <li>Confira o saldo disponível.</li>
            <li>Informe a quantidade.</li>
            <li>
              Toque em <strong>+ Adicionar</strong> para incluir outros
              gêneros, quando necessário. O novo item será apresentado
              na parte superior da relação.
            </li>
            <li>Revise e confirme a saída.</li>
          </Passos>

          <Titulo>PVPS</Titulo>

          <Texto>
            Para materiais controlados por validade, o sistema utiliza
            os lotes aplicáveis respeitando a prioridade de vencimento,
            auxiliando o uso do material que vence primeiro.
          </Texto>

          <Aviso>
            Não é permitido confirmar quantidade superior ao saldo
            disponível. Confira sempre gênero, quantidade e destino
            antes de concluir.
          </Aviso>
        </Tutorial>

        {/* 6. DEVOLUÇÕES E AJUSTES */}

        <Tutorial
          id="devolucoes-ajustes"
          icone="↺"
          titulo="Devoluções e ajustes"
          subtitulo="Transferências, devoluções, perdas, correções e cancelamentos."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            Este módulo trata situações em que o estoque precisa ser
            movimentado ou corrigido fora de um recebimento ou saída
            normal.
          </Texto>

          <Quadro titulo="Transferência">
            Utilize quando o material continua pertencendo ao estoque,
            mas muda fisicamente de um local para outro.
          </Quadro>

          <Quadro titulo="Devolução">
            Utilize quando parte de uma saída retorna fisicamente ao
            depósito. A quantidade devolvida volta para o estoque de
            origem correspondente. Localize a saída e selecione o gênero
            que efetivamente retornou, conferindo a quantidade disponível
            para devolução antes de confirmar.
          </Quadro>

          <Quadro titulo="Perda / Descarte">
            Utilize quando um material precisa ser baixado por perda,
            deterioração, inutilização ou descarte. Informe o motivo.
          </Quadro>

          <Quadro titulo="Correção">
            Utilize para ajustar uma divergência comprovada entre o saldo
            do sistema e a quantidade física. A correção pode aumentar
            ou diminuir o saldo e deve ser justificada. Selecione o gênero
            pelo saldo consolidado e informe a diferença a acrescentar ou
            abater, sem repetir o gênero por entrada ou lote.
          </Quadro>
          <Quadro titulo="Exemplo de correção">
            Se o sistema indica 50 kg e a conferência física identifica
            47 kg, registre uma redução de 3 kg. Se identificar 52 kg,
            registre um acréscimo de 2 kg. Não informe o saldo final como
            se fosse a quantidade da movimentação.
          </Quadro>

          <Quadro titulo="Cancelar saída">
            Utilize quando uma saída registrada precisa ser anulada. A
            saída permanece no histórico como cancelada e o estoque é
            recomposto.
          </Quadro>

          <Aviso>
            Não utilize Correção para substituir uma devolução, perda ou
            transferência. Escolha sempre o procedimento que represente
            o fato realmente ocorrido.
          </Aviso>
        </Tutorial>

        {/* 7. EFETIVO ALIMENTADO */}

        <Tutorial
          id="efetivo-alimentado"
          icone="👥"
          titulo="Efetivo alimentado"
          subtitulo="Planejamento do arranchamento e fechamento diário."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            Permite planejar o efetivo previsto para as refeições e,
            posteriormente, registrar o resultado real do atendimento.
            Essas informações apoiam o planejamento do consumo.
          </Texto>

          <Titulo>Planejamento</Titulo>

          <Passos>
            <li>Acesse <strong>Efetivo alimentado</strong>.</li>
            <li>Confira ou selecione a data planejada.</li>
            <li>Selecione a refeição.</li>
            <li>Informe o efetivo previsto.</li>
            <li>Confira a margem de segurança aplicada.</li>
            <li>Confira o total considerado para planejamento.</li>
            <li>Registre o arranchamento.</li>
          </Passos>

          <Aviso tipo="informacao">
            A margem de segurança ajuda a absorver pequenas variações do
            efetivo. Ela não significa que todo o acréscimo será
            obrigatoriamente consumido.
          </Aviso>

          <Titulo>Fechamento Diário</Titulo>

          <Passos>
            <li>Acesse <strong>Fechamento Diário</strong>.</li>
            <li>Selecione a data.</li>
            <li>Informe o efetivo realmente alimentado.</li>
            <li>Informe as faltas.</li>
            <li>Informe não arranchados que foram atendidos.</li>
            <li>Informe a sobra pesada total, quando houver.</li>
            <li>Confira o resumo e finalize.</li>
          </Passos>

          <Aviso>
            A sobra informada no Fechamento Diário é um dado de
            acompanhamento. Ela não devolve automaticamente gêneros ao
            estoque. Havendo devolução física ao depósito, utilize o
            procedimento próprio de devolução.
          </Aviso>
        </Tutorial>

        {/* 8. RELATÓRIOS */}

        <Tutorial
          id="relatorios"
          icone="📊"
          titulo="Relatórios"
          subtitulo="Consulta, consolidação e exportação dos registros."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            Os relatórios consolidam as informações registradas no
            Estoque Aprov e auxiliam a conferência, acompanhamento e
            prestação de informações do Aprovisionamento.
          </Texto>

          <Titulo>Como gerar</Titulo>

          <Passos>
            <li>Acesse <strong>Relatórios</strong>.</li>
            <li>Informe a data inicial e final.</li>
            <li>Escolha QS + QR, somente QS ou somente QR.</li>
            <li>
              Selecione as informações que deseja incluir, como
              entradas, saídas, devoluções, estoque, efetivo e refeições.
            </li>
            <li>Visualize o relatório.</li>
            <li>Exporte em PDF ou Excel, quando necessário.</li>
          </Passos>

          <Aviso tipo="informacao">
            As movimentações registradas permitem acompanhar saldo
            inicial, recebimentos, saídas, devoluções, perdas, correções
            e transferências.
          </Aviso>

          <Aviso>
            Os alertas de estoque também são apresentados para auxiliar
            na identificação de estoque baixo, falta de material e
            problemas relacionados à validade.
          </Aviso>
        </Tutorial>

        {/* 9. QDAA / RESSUPRIMENTO QS */}

        <Tutorial
          id="qdaa-ressuprimento"
          icone="▤"
          titulo="QDAA / Ressuprimento QS"
          subtitulo="QDAA mensal e planejamento normal bimestral do QS."
        >
          <Titulo>Entenda a diferença</Titulo>

          <Texto>
            O módulo reúne procedimentos relacionados aos gêneros QS,
            mas existem duas periodicidades diferentes que não devem ser
            confundidas.
          </Texto>

          <Quadro titulo="QDAA">
            É realizado mensalmente, com acompanhamento das informações
            dos gêneros QS referentes ao mês.
          </Quadro>

          <Quadro titulo="Ressuprimento QS normal">
            É bimestral. Cada planejamento normal projeta a necessidade
            de abastecimento para um período fixo de 2 meses.
          </Quadro>

          <Titulo>Apoio ao QDAA</Titulo>

          <Texto>
            O Apoio ao QDAA consolida os dados de todos os gêneros QS
            cadastrados, inclusive aqueles com estoque zerado, inativos
            ou sem movimentação no período.
          </Texto>

          <Passos>
            <li>Acesse <strong>QDAA / Ressuprimento QS</strong>.</li>
            <li>Entre em <strong>Apoio ao QDAA</strong>.</li>
            <li>
              Selecione o tipo de consulta: <strong>Mensal</strong> ou
              {' '}<strong>Bimestral</strong>.
            </li>
            <li>
              Informe o mês e o ano. Na consulta bimestral, informe o
              mês inicial: o sistema considerará dois meses consecutivos,
              inclusive quando o segundo mês pertencer ao ano seguinte.
            </li>
            <li>Toque em <strong>Gerar QDAA</strong>.</li>
            <li>Confira o período e os indicadores apresentados.</li>
          </Passos>

          <Titulo>Visualização consolidada e por gênero</Titulo>

          <Quadro titulo="Consolidado">
            Apresenta todos os gêneros em uma tabela contendo unidade de
            medida, estoque inicial, saldo inicial lançado no período,
            recebimentos, devoluções, consumo, perdas, ajustes e estoque
            final calculado. No celular, deslize a tabela lateralmente
            para visualizar todas as colunas.
          </Quadro>

          <Quadro titulo="Por gênero">
            Exibe a relação dos gêneros individualmente. Toque no botão
            Consultar para verificar as informações detalhadas, incluindo
            o estoque final calculado para o período e o estoque físico
            atual registrado no sistema.
          </Quadro>

          <Titulo>Busca e filtros</Titulo>

          <Texto>
            Utilize o campo Buscar gênero para localizar um item pelo
            nome e o campo Filtrar para selecionar todos os gêneros,
            aqueles com movimentação, sem movimentação ou com saldo
            final zerado.
          </Texto>

          <Titulo>Exportação e impressão</Titulo>

          <Passos>
            <li>
              <strong>Excel:</strong> gera um arquivo XLSX com a relação
              dos gêneros QS e uma segunda aba contendo os totais
              separados por unidade de medida.
            </li>
            <li>
              <strong>PDF:</strong> gera o relatório paginado em formato
              A4 paisagem, para conferência e arquivamento.
            </li>
            <li>
              <strong>Imprimir:</strong> abre as opções de impressão
              disponíveis no navegador ou dispositivo utilizado.
            </li>
          </Passos>

          <Aviso tipo="informacao">
            As exportações para Excel, PDF e a impressão incluem todos
            os gêneros QS do período consultado, independentemente dos
            filtros utilizados para a visualização na tela. Os totais são
            separados por unidade de medida, sem somar unidades distintas.
          </Aviso>

          <Titulo>Como interpretar o estoque final</Titulo>

          <Texto>
            O estoque final calculado corresponde ao estoque inicial,
            acrescido dos saldos iniciais lançados no período, recebimentos
            e devoluções, descontados o consumo, as perdas e os ajustes
            negativos, considerando também os ajustes positivos.
            Transferências internas não alteram o saldo total do gênero.
          </Texto>

          <Aviso>
            O estoque final calculado é referente ao período selecionado.
            Não deve ser confundido com o estoque físico atual. O QDAA
            permanece mensal, e a consulta bimestral serve como apoio ao
            planejamento QS. O relatório não substitui o documento
            institucional de QDAA.
          </Aviso>

          <Titulo>Planejamento de Ressuprimento QS</Titulo>

          <Texto>
            O sistema utiliza informações de consumo e estoque para
            auxiliar no cálculo da necessidade do próximo período
            bimestral.
          </Texto>

          <Passos>
            <li>
              Acesse <strong>Planejamento de Ressuprimento QS</strong>.
            </li>
            <li>
              Escolha o período histórico que será usado para calcular a
              média de consumo.
            </li>
            <li>Confira a margem de segurança.</li>
            <li>
              Resolva eventuais referências de consumo pendentes.
            </li>
            <li>Analise a sugestão calculada pelo Estoque Aprov.</li>
            <li>Informe a quantidade que será efetivamente planejada.</li>
            <li>
              Quando alterar uma quantidade, registre a justificativa
              quando solicitada.
            </li>
            <li>Salve como rascunho ou finalize o planejamento.</li>
          </Passos>

          <Aviso>
            O período histórico de 1, 2, 3 ou 6 meses é utilizado apenas
            para calcular a média de consumo. Ele não muda o ciclo de
            ressuprimento normal, que permanece sempre em{' '}
            <strong>2 meses</strong>.
          </Aviso>

          <Titulo>Referência de Consumo QS</Titulo>

          <Texto>
            Quando ainda não existe histórico suficiente no Estoque
            Aprov, pode ser necessário informar uma referência de
            consumo para o gênero. Essa referência permite que o sistema
            tenha uma base para auxiliar o planejamento.
          </Texto>

          <Titulo>Histórico de Ressuprimentos</Titulo>

          <Texto>
            Utilize o histórico para consultar planejamentos já
            registrados, seus parâmetros, quantidades, justificativas e
            demais informações relacionadas ao ciclo.
          </Texto>

          <Titulo>Ressuprimento Complementar</Titulo>

          <Texto>
            Durante um ciclo bimestral pode surgir, excepcionalmente, a
            necessidade de solicitar quantidade adicional. Isso pode
            ocorrer, por exemplo, quando o material recebido foi inferior
            ao planejado, houve erro nos dados ou surgiu uma necessidade
            operacional inesperada.
          </Texto>

          <Passos>
            <li>Abra o planejamento bimestral finalizado.</li>
            <li>
              Acesse <strong>Ressuprimento complementar</strong>.
            </li>
            <li>Selecione somente os gêneros necessários.</li>
            <li>Informe a quantidade adicional.</li>
            <li>Registre obrigatoriamente a justificativa.</li>
            <li>Confirme o complementar.</li>
          </Passos>

          <Aviso>
            O Ressuprimento Complementar não cria um novo ciclo e não
            altera o planejamento original. Mais de um complementar pode
            ser registrado durante o mesmo ciclo, quando necessário.
          </Aviso>

          <Aviso tipo="informacao">
            O complementar registra a necessidade de ressuprimento, mas
            não movimenta o estoque. Quando o material chegar
            fisicamente, registre a entrada em{' '}
            <strong>Novo recebimento</strong>.
          </Aviso>
        </Tutorial>

        {/* 10. LOCAIS DE ARMAZENAMENTO */}

        <Tutorial
          id="locais"
          icone="🏬"
          titulo="Locais de armazenamento"
          subtitulo="Organização dos espaços físicos do depósito."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            Identifica os espaços físicos onde os gêneros ficam
            armazenados. O local registrado no sistema deve representar
            onde o material realmente se encontra.
          </Texto>

          <Titulo>Como cadastrar</Titulo>

          <Passos>
            <li>Na tela inicial, acesse <strong>Locais</strong>.</li>
            <li>Informe um nome claro para o local.</li>
            <li>Informe uma descrição, quando necessário.</li>
            <li>Toque em <strong>Adicionar local</strong>.</li>
          </Passos>

          <Aviso>
            Não cadastre nomes diferentes para o mesmo espaço físico. O
            sistema também impede a duplicidade do nome do local.
          </Aviso>

          <Titulo>Onde é utilizado</Titulo>

          <Texto>
            Os locais são utilizados no Estoque Inicial, recebimentos,
            consulta de saldos, transferências e como referência de
            armazenamento nas configurações aplicáveis.
          </Texto>

          <Titulo>Editar um local</Titulo>

          <Passos>
            <li>Abra <strong>Ver locais cadastrados</strong>.</li>
            <li>Localize o registro.</li>
            <li>Toque em <strong>Editar local</strong>.</li>
            <li>Corrija o nome ou a descrição.</li>
            <li>Salve a alteração.</li>
          </Passos>

          <Aviso>
            Editar o nome do local não representa movimentação física de
            estoque. Se o gênero realmente mudar de um local para outro,
            registre uma <strong>Transferência</strong> em Devoluções e
            ajustes.
          </Aviso>
        </Tutorial>

        {/* 11. UNIDADES DE MEDIDA */}

        <Tutorial
          id="unidades"
          icone="⚖"
          titulo="Unidades de medida"
          subtitulo="Cadastro das unidades utilizadas nos gêneros."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            A unidade de medida define como a quantidade de cada gênero
            será controlada no Estoque Aprov. Exemplos comuns são kg
            para quilograma, L para litro e un para unidade.
          </Texto>

          <Titulo>Como cadastrar</Titulo>

          <Passos>
            <li>Na tela inicial, acesse <strong>Unidades</strong>.</li>
            <li>
              Em Nova unidade, informe a <strong>Sigla</strong>, por
              exemplo: kg.
            </li>
            <li>
              Informe o <strong>Nome da unidade</strong>, por exemplo:
              Quilograma.
            </li>
            <li>Toque em <strong>Adicionar unidade</strong>.</li>
          </Passos>

          <Aviso tipo="informacao">
            A nova unidade é cadastrada como ativa e fica disponível para
            utilização nos gêneros QS e QR.
          </Aviso>

          <Aviso>
            A sigla deve ser única. Não é permitido cadastrar outra
            unidade com a mesma sigla.
          </Aviso>

          <Titulo>Consultar e editar</Titulo>

          <Passos>
            <li>
              Toque em <strong>Ver unidades cadastradas</strong>.
            </li>
            <li>Localize a unidade desejada.</li>
            <li>Entre na edição.</li>
            <li>
              Altere sigla, nome ou situação, quando necessário.
            </li>
            <li>Salve.</li>
          </Passos>

          <Titulo>Ativar ou inativar</Titulo>

          <Texto>
            Uma unidade ativa permanece disponível para utilização nos
            cadastros. Quando não deve mais ser utilizada, ela pode ser
            marcada como inativa.
          </Texto>

          <Aviso>
            Se a unidade estiver vinculada a um ou mais gêneros, o
            sistema não permitirá sua inativação. Primeiro será
            necessário alterar os gêneros vinculados.
          </Aviso>

          <Aviso tipo="informacao">
            Como a unidade define a interpretação das quantidades do
            gênero, confira esse cadastro cuidadosamente antes de iniciar
            as movimentações reais do estoque.
          </Aviso>
        </Tutorial>
                {/* 12. GRUPOS DE GÊNEROS */}

        <Tutorial
          id="grupos-generos"
          icone="≡"
          titulo="Grupos de gêneros"
          subtitulo="Organização das categorias em grandes grupos do estoque."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            Os grupos representam o nível mais amplo de organização dos
            gêneros alimentícios no Estoque Aprov. Eles reúnem categorias
            com características semelhantes, facilitando a organização,
            as consultas, os relatórios e o planejamento.
          </Texto>

          <Quadro titulo="Estrutura do cadastro">
            A organização segue a sequência:
            <strong> Grupo → Categoria → Gênero</strong>.
            Primeiro é criado o grupo; depois, as categorias podem ser
            vinculadas a ele; por fim, os gêneros são organizados dentro
            das respectivas categorias.
          </Quadro>

          <Titulo>Como cadastrar um grupo</Titulo>

          <Passos>
            <li>
              Na tela inicial, acesse <strong>Grupos</strong>.
            </li>
            <li>
              Em <strong>Novo grupo</strong>, informe o nome do grupo.
            </li>
            <li>
              Informe uma descrição para facilitar sua identificação,
              quando necessário.
            </li>
            <li>
              Toque em <strong>Adicionar grupo</strong>.
            </li>
          </Passos>

          <Aviso tipo="informacao">
            Todo novo grupo é cadastrado como ativo e, depois de criado,
            fica disponível para seleção no cadastro das categorias.
          </Aviso>

          <Aviso>
            O nome do grupo deve ser único. O sistema não permite
            cadastrar dois grupos com o mesmo nome.
          </Aviso>

          <Titulo>Consultar os grupos cadastrados</Titulo>

          <Passos>
            <li>
              Toque em <strong>Ver grupos cadastrados</strong>.
            </li>
            <li>
              Localize o grupo desejado.
            </li>
            <li>
              Confira seu nome, descrição e situação.
            </li>
            <li>
              Confira também a quantidade de categorias vinculadas
              ao grupo.
            </li>
          </Passos>

          <Titulo>Editar um grupo</Titulo>

          <Passos>
            <li>
              Abra a relação de grupos cadastrados.
            </li>
            <li>
              Localize o grupo e toque em <strong>Editar grupo</strong>.
            </li>
            <li>
              Altere o nome ou a descrição, quando necessário.
            </li>
            <li>
              Se necessário, altere a situação entre
              <strong> Ativo</strong> e <strong>Inativo</strong>.
            </li>
            <li>
              Toque em <strong>Salvar</strong>.
            </li>
          </Passos>

          <Titulo>Ativar ou inativar</Titulo>

          <Texto>
            Um grupo ativo permanece disponível para utilização na
            organização das categorias. Quando ele não deve mais ser
            utilizado, pode ser marcado como inativo.
          </Texto>

          <Aviso>
            Um grupo que possui categorias vinculadas
            <strong> não pode ser inativado</strong>. Antes da
            inativação, as categorias vinculadas deverão ser alteradas
            para outro grupo ou reorganizadas conforme a necessidade.
          </Aviso>

          <Aviso tipo="informacao">
            Antes de iniciar o cadastro dos gêneros, procure definir uma
            estrutura simples e coerente de grupos e categorias. Isso
            evita duplicidades e facilita a localização dos materiais
            durante a operação do estoque.
          </Aviso>
        </Tutorial>
                {/* 13. CATEGORIAS DE GÊNEROS */}

        <Tutorial
          id="categorias-generos"
          icone="▦"
          titulo="Categorias de gêneros"
          subtitulo="Organização dos gêneros e definição de padrões de controle."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            As categorias representam o nível intermediário de organização
            do estoque. Elas ficam abaixo dos grupos e servem para reunir
            gêneros com características semelhantes, além de permitir a
            definição de padrões que serão sugeridos no cadastro dos gêneros.
          </Texto>

          <Quadro titulo="Estrutura do estoque">
            A organização segue a sequência:
            <strong> Grupo → Categoria → Gênero</strong>.
            Por exemplo, um grupo pode reunir várias categorias e cada
            categoria pode possuir diversos gêneros vinculados.
          </Quadro>

          <Titulo>Como cadastrar uma categoria</Titulo>

          <Passos>
            <li>
              Na tela inicial, acesse <strong>Categorias</strong>.
            </li>
            <li>
              Em <strong>Nova categoria</strong>, informe o nome.
            </li>
            <li>
              Selecione o <strong>Grupo de gêneros</strong> ao qual ela
              pertence. Caso ainda não esteja definido, o campo pode
              permanecer como <strong>Não definido</strong>.
            </li>
            <li>
              Marque <strong>Controla lote</strong> quando esse for o
              padrão esperado para os gêneros dessa categoria.
            </li>
            <li>
              Marque <strong>Controla validade</strong> quando os gêneros
              normalmente exigirem esse controle.
            </li>
            <li>
              Se existir um local normalmente utilizado para essa categoria,
              selecione-o em <strong>Local habitual da categoria</strong>.
            </li>
            <li>
              Toque em <strong>Adicionar categoria</strong>.
            </li>
          </Passos>

          <Aviso tipo="informacao">
            Uma nova categoria é cadastrada como ativa. Somente grupos e
            locais ativos podem ser selecionados no cadastro.
          </Aviso>

          <Titulo>Padrões de lote e validade</Titulo>

          <Texto>
            Os campos Controla lote e Controla validade funcionam como
            padrões da categoria. Quando um gênero for vinculado a ela,
            esses controles serão sugeridos automaticamente para facilitar
            o cadastro.
          </Texto>

          <Aviso>
            Esses campos são padrões sugeridos para os gêneros da categoria.
            Antes de concluir o cadastro de cada gênero, confira se o controle
            de lote e validade realmente corresponde à forma como aquele
            material deve ser administrado.
          </Aviso>

          <Titulo>Local habitual</Titulo>

          <Texto>
            O local habitual indica onde os gêneros daquela categoria
            normalmente ficam armazenados. Essa informação ajuda a
            padronizar o cadastro e a organização física do depósito.
          </Texto>

          <Aviso tipo="informacao">
            Local habitual não significa que o material esteja
            obrigatoriamente naquele local. A posição real do estoque é
            determinada pelas movimentações registradas no sistema.
          </Aviso>

          <Titulo>Consultar as categorias</Titulo>

          <Passos>
            <li>
              Toque em <strong>Ver categorias cadastradas</strong>.
            </li>
            <li>Localize a categoria desejada.</li>
            <li>Confira o grupo ao qual ela está vinculada.</li>
            <li>Confira sua situação: Ativo ou Inativo.</li>
            <li>
              Confira os padrões de lote e validade.
            </li>
            <li>Confira o local habitual.</li>
            <li>
              Confira a quantidade de gêneros vinculados.
            </li>
          </Passos>

          <Titulo>Editar uma categoria</Titulo>

          <Passos>
            <li>Abra as categorias cadastradas.</li>
            <li>
              Localize a categoria e toque em
              <strong> Editar categoria</strong>.
            </li>
            <li>Altere o nome, quando necessário.</li>
            <li>
              Altere o grupo ao qual ela pertence, se necessário.
            </li>
            <li>
              Revise os padrões de lote e validade.
            </li>
            <li>
              Altere o local habitual, quando necessário.
            </li>
            <li>
              Altere a situação entre <strong>Ativo</strong> e
              <strong> Inativo</strong>, quando aplicável.
            </li>
            <li>Toque em <strong>Salvar</strong>.</li>
          </Passos>

          <Titulo>Ativar ou inativar</Titulo>

          <Texto>
            Uma categoria ativa permanece disponível para utilização no
            cadastro dos gêneros. Quando não deve mais ser utilizada, pode
            ser marcada como inativa.
          </Texto>

          <Aviso>
            Uma categoria vinculada a um ou mais gêneros
            <strong> não pode ser inativada</strong>. Primeiro será
            necessário alterar os gêneros vinculados.
          </Aviso>

          <Aviso>
            O nome da categoria deve ser único. O sistema não permite duas
            categorias com o mesmo nome.
          </Aviso>

          <Aviso tipo="informacao">
            Organize grupos e categorias antes de cadastrar os gêneros
            definitivos. Uma estrutura bem definida facilita consultas,
            relatórios e a administração do estoque no uso diário.
          </Aviso>
        </Tutorial>
                {/* 14. USUÁRIOS E PERMISSÕES */}

        <Tutorial
          id="usuarios-permissoes"
          icone="👤"
          titulo="Usuários e permissões"
          subtitulo="Cadastro de usuários e definição dos níveis de acesso."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            O módulo Usuários e permissões controla quem pode acessar o
            Estoque Aprov e quais áreas do sistema ficam disponíveis para
            cada usuário. Cada militar ou usuário autorizado deve possuir
            seu próprio acesso.
          </Texto>

          <Aviso tipo="informacao">
            Somente o <strong>Administrador Principal</strong> pode
            cadastrar, editar, ativar ou inativar usuários.
          </Aviso>

          <Titulo>Perfis disponíveis</Titulo>

          <Quadro titulo="Administrador Principal">
            Possui acesso administrativo ao sistema e é o único perfil
            autorizado a gerenciar usuários e permissões.
          </Quadro>

          <Quadro titulo="Administrador">
            Possui acesso às rotinas administrativas, configurações,
            cadastros, relatórios, QDAA e Ressuprimento QS, além das
            principais operações do estoque.
          </Quadro>

          <Quadro titulo="Chefe do Depósito">
            Atua principalmente nas rotinas do depósito. Pode consultar
            estoque, registrar estoque inicial, recebimentos, saídas,
            devoluções e ajustes, conforme as permissões operacionais
            disponibilizadas pelo sistema.
          </Quadro>

          <Quadro titulo="Graduado de Serviço">
            Possui acesso às rotinas operacionais necessárias ao serviço,
            como consulta de estoque, recebimentos, saídas, devoluções e
            ajustes, além do registro e fechamento relacionados ao efetivo
            alimentado.
          </Quadro>

          <Aviso>
            Os módulos apresentados na tela inicial variam conforme o perfil
            do usuário. Se determinada função não estiver autorizada para o
            perfil, ela não ficará disponível normalmente para acesso.
          </Aviso>

          <Titulo>Como cadastrar um usuário</Titulo>

          <Passos>
            <li>
              Na tela inicial, acesse
              <strong> Usuários e permissões</strong>.
            </li>
            <li>
              Em <strong>Novo usuário</strong>, informe o nome.
            </li>
            <li>
              Informe posto ou graduação, quando aplicável.
            </li>
            <li>
              Informe a função exercida pelo usuário, quando aplicável.
            </li>
            <li>
              Crie um <strong>Login</strong> para acesso ao sistema.
            </li>
            <li>
              Informe a <strong>Senha inicial</strong>.
            </li>
            <li>
              Escolha o <strong>Perfil de acesso</strong> adequado às
              atribuições do usuário.
            </li>
            <li>
              Confira os dados e toque em
              <strong> Cadastrar usuário</strong>.
            </li>
          </Passos>

          <Aviso>
            O login deve possuir pelo menos 3 caracteres e não pode estar
            sendo utilizado por outro usuário. A senha deve possuir pelo
            menos <strong>8 caracteres</strong>.
          </Aviso>

          <Aviso tipo="informacao">
            Todo novo usuário é criado inicialmente com situação
            <strong> Ativo</strong>.
          </Aviso>

          <Titulo>Consultar usuários</Titulo>

          <Texto>
            A relação de usuários permite verificar os dados de identificação,
            login, perfil de acesso, situação e informação do último acesso.
            Quando o usuário ainda não tiver utilizado o sistema, será
            indicado que ele nunca acessou.
          </Texto>

          <Titulo>Editar um usuário</Titulo>

          <Passos>
            <li>
              Localize o usuário cadastrado.
            </li>
            <li>
              Toque em <strong>Editar usuário</strong>.
            </li>
            <li>
              Altere nome, posto ou graduação e função, se necessário.
            </li>
            <li>
              Altere o login, quando necessário.
            </li>
            <li>
              Confira ou altere o perfil de acesso.
            </li>
            <li>
              Confira a situação: <strong>Ativo</strong> ou
              <strong> Inativo</strong>.
            </li>
            <li>
              Para trocar a senha, informe uma nova senha no campo
              correspondente.
            </li>
            <li>
              Salve as alterações.
            </li>
          </Passos>

          <Aviso tipo="informacao">
            Ao editar um usuário, deixe o campo
            <strong> Nova senha</strong> em branco quando desejar manter a
            senha atual.
          </Aviso>

          <Titulo>Ativar ou inativar</Titulo>

          <Texto>
            Um usuário ativo permanece autorizado a acessar o Estoque Aprov
            conforme seu perfil. Quando o acesso não for mais necessário,
            o Administrador Principal pode alterar sua situação para
            Inativo.
          </Texto>

          <Aviso>
            O Administrador Principal que está utilizando o sistema
            <strong> não pode inativar o próprio usuário</strong> e também
            não pode retirar de si mesmo o perfil de Administrador
            Principal.
          </Aviso>

          <Aviso>
            O Estoque Aprov deve manter
            <strong> pelo menos um Administrador Principal ativo</strong>.
            Por segurança, o sistema bloqueia qualquer alteração que deixe
            o sistema sem um Administrador Principal ativo.
          </Aviso>

          <Titulo>Boas práticas de acesso</Titulo>

          <Passos>
            <li>
              Crie um usuário individual para cada pessoa autorizada.
            </li>
            <li>
              Não compartilhe login e senha entre usuários.
            </li>
            <li>
              Escolha o perfil de acordo com a função realmente exercida.
            </li>
            <li>
              Inative acessos que não sejam mais necessários.
            </li>
            <li>
              Altere a senha quando houver suspeita de comprometimento do
              acesso.
            </li>
          </Passos>

          <Aviso tipo="informacao">
            As alterações realizadas no gerenciamento de usuários são
            registradas pelo sistema para fins de rastreabilidade.
          </Aviso>
        </Tutorial>
                {/* 15. GÊNEROS QS/QR */}

        <Tutorial
          id="generos-qs-qr"
          icone="📦"
          titulo="Gêneros QS/QR"
          subtitulo="Cadastro e configuração dos gêneros controlados pelo estoque."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            O cadastro de gêneros define os materiais que serão controlados
            pelo Estoque Aprov. É nele que cada gênero recebe sua
            classificação QS ou QR, categoria, unidade de medida e demais
            regras utilizadas nas movimentações do estoque.
          </Texto>

          <Quadro titulo="Classificação">
            <strong>QS — Cadeia de suprimento:</strong> gêneros recebidos
            pela cadeia de suprimento.
            <br />
            <br />
            <strong>QR — Compra local:</strong> gêneros obtidos por
            aquisição local.
          </Quadro>

          <Aviso tipo="informacao">
            As carnes fazem parte do <strong>QS</strong>. Antes de cadastrar
            um gênero, confira sua classificação para evitar registros na
            origem incorreta.
          </Aviso>

          <Titulo>Antes de cadastrar</Titulo>

          <Texto>
            Para facilitar o cadastro, é recomendável que a estrutura básica
            do sistema já esteja organizada, principalmente unidades de
            medida, grupos, categorias e locais de armazenamento.
          </Texto>

          <Titulo>Como cadastrar um gênero</Titulo>

          <Passos>
            <li>
              Na tela inicial, acesse <strong>Gêneros QS/QR</strong>.
            </li>
            <li>
              Escolha a classificação <strong>QS</strong> ou
              <strong> QR</strong>.
            </li>
            <li>
              Informe o <strong>Nome</strong> do gênero.
            </li>
            <li>
              Selecione a <strong>Categoria</strong>, quando aplicável.
            </li>
            <li>
              Selecione a <strong>Unidade de medida</strong>.
            </li>
            <li>
              Defina se o gênero <strong>Controla lote</strong>.
            </li>
            <li>
              Defina se o gênero <strong>Controla validade</strong>.
            </li>
            <li>
              Informe o <strong>Estoque mínimo</strong>, quando desejar
              utilizar esse parâmetro de controle.
            </li>
            <li>
              Informe o <strong>Valor unitário de referência</strong>,
              quando necessário.
            </li>
            <li>
              Selecione o <strong>Local habitual</strong>, quando houver.
            </li>
            <li>
              Confira os dados e toque em
              <strong> Salvar gênero QS</strong> ou
              <strong> Salvar gênero QR</strong>, conforme a classificação.
            </li>
          </Passos>

          <Titulo>Categoria e padrões automáticos</Titulo>

          <Texto>
            Quando uma categoria é selecionada, o sistema pode preencher
            automaticamente os padrões definidos nela para controle de lote,
            controle de validade e local habitual.
          </Texto>

          <Aviso>
            Os dados sugeridos pela categoria devem ser conferidos antes de
            salvar. O gênero possui sua própria configuração e ela deve
            representar a forma como o material realmente será controlado.
          </Aviso>

          <Titulo>Controle de lote</Titulo>

          <Texto>
            Marque <strong>Controla lote</strong> quando for necessário
            identificar e acompanhar os diferentes lotes recebidos daquele
            gênero. Esse controle auxilia a rastreabilidade das entradas,
            saldos e saídas.
          </Texto>

          <Aviso>
            Os gêneros classificados como <strong>FLV</strong> não devem
            utilizar controle por lote. Para FLV, mantenha o controle de
            lote desmarcado.
          </Aviso>

          <Titulo>Controle de validade</Titulo>

          <Texto>
            Marque <strong>Controla validade</strong> quando o gênero exigir
            acompanhamento da data de vencimento. Essa informação permite
            que o sistema auxilie no controle dos materiais que precisam ser
            utilizados primeiro.
          </Texto>

          <Aviso tipo="informacao">
            Para gêneros com validade, a movimentação do estoque deve
            observar o princípio PVPS — Primeiro que Vence, Primeiro que
            Sai.
          </Aviso>

          <Titulo>Estoque mínimo</Titulo>

          <Texto>
            O estoque mínimo é um parâmetro opcional utilizado para indicar
            a quantidade mínima desejada para o gênero. Ele auxilia na
            identificação de materiais que precisam de atenção para
            reposição.
          </Texto>

          <Aviso>
            Informe o estoque mínimo utilizando a mesma unidade de medida
            cadastrada para o gênero.
          </Aviso>

          <Titulo>Valor unitário de referência</Titulo>

          <Texto>
            O valor unitário de referência é opcional e pode ser utilizado
            pelo sistema em consultas de orçamento estimado.
          </Texto>

          <Aviso>
            Esse valor <strong>não representa crédito, empenho ou saldo
            financeiro</strong>. O Estoque Aprov não utiliza esse campo como
            controle financeiro de QR.
          </Aviso>

          <Titulo>Local habitual</Titulo>

          <Texto>
            O local habitual indica onde o gênero normalmente é armazenado.
            A seleção facilita a padronização das movimentações e a
            organização do depósito.
          </Texto>

          <Aviso tipo="informacao">
            Para os gêneros FLV, utilize como referência o local destinado
            aos hortifrutigranjeiros, normalmente a
            <strong> Câmara de Resfriamento</strong>, conforme a organização
            física adotada pelo Aprovisionamento.
          </Aviso>

          <Titulo>Consultar os gêneros cadastrados</Titulo>

          <Texto>
            A relação de gêneros permite conferir a classificação QS ou QR,
            categoria, unidade de medida, controles de lote e validade,
            estoque mínimo, local habitual, valor unitário de referência e
            situação do cadastro.
          </Texto>

          <Titulo>Editar um gênero</Titulo>

          <Passos>
            <li>
              Abra a relação de gêneros cadastrados.
            </li>
            <li>
              Localize o gênero desejado e toque em
              <strong> Editar gênero</strong>.
            </li>
            <li>
              Confira ou altere sua classificação QS ou QR.
            </li>
            <li>
              Altere nome, categoria ou unidade de medida, quando
              necessário.
            </li>
            <li>
              Revise os controles de lote e validade.
            </li>
            <li>
              Revise o estoque mínimo e o valor unitário de referência.
            </li>
            <li>
              Altere o local habitual, se necessário.
            </li>
            <li>
              Confira a situação <strong>Ativo</strong> ou
              <strong> Inativo</strong>.
            </li>
            <li>
              Salve as alterações.
            </li>
          </Passos>

          <Aviso>
            Para cadastrar ou alterar um gênero, a unidade de medida
            selecionada deve estar ativa. Quando forem informados categoria
            e local habitual, eles também precisam estar ativos.
          </Aviso>

          <Titulo>Ativo e inativo</Titulo>

          <Texto>
            A situação permite manter o histórico de um gênero que deixou
            de ser utilizado sem precisar criar outro cadastro ou apagar
            informações anteriores. Utilize a inativação quando o material
            não fizer mais parte da rotina operacional.
          </Texto>

          <Titulo>Cuidados no cadastro</Titulo>

          <Passos>
            <li>
              Evite cadastrar o mesmo gênero mais de uma vez na mesma
              classificação.
            </li>
            <li>
              Confirme sempre se o gênero pertence ao QS ou ao QR.
            </li>
            <li>
              Utilize uma unidade de medida compatível com a forma de
              recebimento e movimentação do material.
            </li>
            <li>
              Configure lote e validade conforme a necessidade real de
              controle.
            </li>
            <li>
              Para FLV, não utilize controle por lote.
            </li>
            <li>
              Defina estoque mínimo quando esse parâmetro for útil para o
              acompanhamento operacional.
            </li>
          </Passos>

          <Aviso tipo="informacao">
            Um cadastro correto dos gêneros é fundamental porque essas
            informações serão utilizadas posteriormente no estoque inicial,
            recebimentos, saídas, consultas, alertas, relatórios e
            planejamento do Aprovisionamento.
          </Aviso>
        </Tutorial>

        {/* 16. CARDÁPIO */}

        <Tutorial
          id="cardapio"
          icone="🍽️"
          titulo="Cardápio"
          subtitulo="Planejamento e consulta das refeições do Aprovisionamento."
        >
          <Titulo>Para que serve</Titulo>

          <Texto>
            O módulo Cardápio registra as preparações previstas para cada
            dia, permitindo que o Aprovisionamento consulte antecipadamente
            as refeições e organize as atividades relacionadas ao consumo
            dos gêneros.
          </Texto>

          <Aviso tipo="informacao">
            O planejamento do cardápio também auxilia a preparação das
            necessidades de gêneros perecíveis, especialmente os
            <strong> FLV</strong>.
          </Aviso>

          <Titulo>Quem pode utilizar</Titulo>

          <Quadro titulo="Administradores">
            O Administrador Principal e o Administrador podem cadastrar,
            consultar e alterar os cardápios.
          </Quadro>

          <Quadro titulo="Perfis operacionais">
            O Chefe do Depósito e o Graduado de Serviço podem consultar os
            cardápios cadastrados, mas não podem alterá-los.
          </Quadro>

          <Titulo>Como cadastrar o cardápio</Titulo>

          <Passos>
            <li>
              Na tela inicial, acesse <strong>Cardápio</strong>.
            </li>
            <li>
              Em <strong>Data do cardápio</strong>, selecione o dia que
              deseja planejar.
            </li>
            <li>
              Informe as preparações previstas para
              <strong> Café</strong>, quando houver.
            </li>
            <li>
              Informe as preparações do <strong>Almoço</strong>.
            </li>
            <li>
              Informe as preparações do <strong>Jantar</strong>, quando
              houver.
            </li>
            <li>
              Informe as preparações da <strong>Ceia</strong>, quando
              houver.
            </li>
            <li>
              Utilize <strong>Observação</strong> para registrar alguma
              informação complementar necessária.
            </li>
            <li>
              Confira as informações e toque em
              <strong> Cadastrar cardápio</strong>.
            </li>
          </Passos>

          <Aviso>
            Para cadastrar um cardápio é necessário informar pelo menos uma
            refeição. O campo Observação, sozinho, não é suficiente para
            criar o registro.
          </Aviso>

          <Titulo>Preenchimento das refeições</Titulo>

          <Texto>
            Em cada refeição, relacione de forma clara as preparações
            previstas. Os campos permitem registrar mais de um item,
            facilitando a leitura do cardápio completo daquele período.
          </Texto>

          <Quadro titulo="Exemplo de almoço">
            Arroz
            <br />
            Feijão
            <br />
            Carne com mandioca
            <br />
            Salada
          </Quadro>

          <Aviso tipo="informacao">
            Não é obrigatório preencher todas as refeições. Registre
            somente aquelas previstas para a data selecionada.
          </Aviso>

          <Titulo>Consultar um cardápio</Titulo>

          <Passos>
            <li>
              Acesse o módulo <strong>Cardápio</strong>.
            </li>
            <li>
              Selecione a data desejada.
            </li>
            <li>
              O sistema consultará automaticamente o cardápio daquela data.
            </li>
            <li>
              Se existir registro, serão apresentadas as refeições e
              observações cadastradas.
            </li>
          </Passos>

          <Texto>
            Os botões <strong>Anterior</strong>, <strong>Hoje</strong> e
            <strong> Próximo</strong> permitem navegar rapidamente entre os
            dias sem precisar selecionar cada data manualmente.
          </Texto>

          <Aviso tipo="informacao">
            Quando houver um cardápio cadastrado, o sistema também apresenta
            o usuário responsável pelo último registro ou alteração.
          </Aviso>

          <Titulo>Alterar um cardápio</Titulo>

          <Passos>
            <li>
              Selecione a data do cardápio que deseja alterar.
            </li>
            <li>
              O sistema carregará as informações já cadastradas.
            </li>
            <li>
              Faça as correções necessárias nas refeições ou observações.
            </li>
            <li>
              Toque em <strong>Salvar alterações</strong>.
            </li>
          </Passos>

          <Aviso>
            Ao salvar novamente uma data que já possui cardápio, o sistema
            atualiza o registro existente. Não é criado um segundo cardápio
            para o mesmo dia.
          </Aviso>

          <Titulo>Planejamento semanal</Titulo>

          <Texto>
            O cardápio deve ser mantido com antecedência suficiente para que
            o depósito e os demais envolvidos no Aprovisionamento consigam
            organizar os gêneros necessários para as refeições previstas.
          </Texto>

          <Aviso tipo="informacao">
            Na sexta-feira, o Painel de Avisos pode apresentar um lembrete
            relacionado ao cardápio da próxima semana, auxiliando o
            planejamento antecipado, especialmente dos gêneros FLV.
          </Aviso>

          <Titulo>Cardápio e FLV</Titulo>

          <Texto>
            O planejamento das refeições deve servir como referência para a
            verificação dos gêneros FLV que serão necessários nos dias
            seguintes. Isso ajuda a evitar falta de material, excesso de
            perecíveis e desperdícios.
          </Texto>

          <Aviso>
            A existência do cardápio não substitui a conferência física dos
            FLV. A verificação diária continua necessária para avaliar
            quantidade disponível, condições do material e necessidade de
            utilização.
          </Aviso>

          <Titulo>Boas práticas</Titulo>

          <Passos>
            <li>
              Cadastre os cardápios com antecedência.
            </li>
            <li>
              Descreva as preparações de forma simples e objetiva.
            </li>
            <li>
              Confira se a data selecionada está correta antes de salvar.
            </li>
            <li>
              Atualize o cardápio sempre que houver mudança no planejamento.
            </li>
            <li>
              Utilize as informações para orientar a preparação e o uso dos
              gêneros, principalmente os perecíveis.
            </li>
          </Passos>

          <Aviso tipo="informacao">
            Um cardápio atualizado melhora o planejamento do estoque e
            permite que o Aprovisionamento antecipe necessidades antes da
            preparação das refeições.
          </Aviso>
        </Tutorial>
      </div>

      <div
        style={{
          marginTop: '15px',
          borderTop: '1px solid rgba(92, 62, 32, .14)',
          textAlign: 'center',
          color: '#79562f',
          fontSize: '12px',
          lineHeight: 1.5,
          fontWeight: 700,
        }}
      >
        Manual do Estoque Aprov · Orientações para utilização segura e
        correta do sistema.
      </div>
    </section>
  );
}
