import { useEffect, useState } from 'react';
import { ageAt, compare, diffExact, fmt, inputDate, nextBirthday, parseDate, today, totalDays, weekday, zodiac } from './calculations';

type Mode = 'compare' | 'age' | 'dates';

const route: Record<string, Mode> = {
  '/': 'compare',
  '/comparar-idades': 'compare',
  '/calculadora-de-idade': 'age',
  '/diferenca-entre-datas': 'dates',
};

const pageContent = {
  compare: {
    title: 'Compare duas idades com precisão',
    subtitle: 'Descubra quem nasceu primeiro e veja a diferença exata entre dois aniversários.',
    descriptionTitle: 'O que a comparação revela?',
    description: 'Informe as duas datas de nascimento para comparar a idade em anos, meses e dias. O resultado também mostra o total de dias vividos por cada pessoa e quanto tempo separa os aniversários.',
    tips: [
      ['Idade lado a lado', 'Veja os dois resultados no mesmo painel, sem precisar fazer contas.'],
      ['Diferença no calendário', 'A comparação considera a duração real dos meses e os anos bissextos.'],
      ['Compartilhe o resultado', 'Envie a comparação para outra pessoa ou copie o link com as datas.'],
    ],
  },
  age: {
    title: 'Descubra sua idade exata',
    subtitle: 'Veja há quanto tempo você nasceu e quando chega seu próximo aniversário.',
    descriptionTitle: 'Muito além dos anos completos',
    description: 'A idade é calculada a partir da sua data de nascimento e do dia de hoje. Você recebe o resultado em anos, meses e dias, além de uma contagem de dias vividos, dia da semana em que nasceu e signo do zodíaco.',
    tips: [
      ['Sua idade no calendário', 'Meses com 28, 29, 30 ou 31 dias são tratados conforme o calendário.'],
      ['Próximo aniversário', 'Descubra a data da próxima comemoração e quantos dias faltam.'],
      ['Privacidade', 'O cálculo acontece no seu navegador. Não é necessário criar uma conta.'],
    ],
  },
  dates: {
    title: 'Calcule a diferença entre datas',
    subtitle: 'Saiba exatamente quanto tempo existe entre duas datas, no passado ou no futuro.',
    descriptionTitle: 'Calcule qualquer intervalo',
    description: 'Use esta ferramenta para medir o tempo entre o início e o fim de um período: duração de um projeto, tempo de relacionamento, prazo, viagem ou qualquer outro acontecimento. A ordem das datas não altera a duração calculada.',
    tips: [
      ['Anos, meses e dias', 'O intervalo é apresentado em unidades do calendário, sem tratar todo mês como se tivesse 30 dias.'],
      ['Total de dias', 'Confira também a quantidade total de dias entre as duas datas.'],
      ['Datas flexíveis', 'Você pode calcular períodos passados, atuais ou futuros.'],
    ],
  },
};

function App() {
  const mode = route[location.pathname] ?? 'compare';
  const page = pageContent[mode];
  const [n1, N1] = useState('');
  const [n2, N2] = useState('');
  const [v1, V1] = useState('');
  const [v2, V2] = useState('');
  const [done, D] = useState(false);
  const [err, E] = useState('');
  const now = today();
  const a = parseDate(v1);
  const b = parseDate(v2);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get('a')) V1(q.get('a')!);
    if (q.get('b')) V2(q.get('b')!);
  }, []);

  useEffect(() => {
    const seo = mode === 'compare'
      ? { title: 'Comparar idades: diferença entre aniversários | IdadeExata', description: 'Compare duas datas de nascimento, descubra quem é mais velho e veja a diferença exata em anos, meses, dias e dias vividos.' }
      : mode === 'age'
        ? { title: 'Calculadora de idade exata e próximo aniversário | IdadeExata', description: 'Descubra sua idade em anos, meses e dias, quantos dias você já viveu e quando será seu próximo aniversário.' }
        : { title: 'Calculadora de diferença entre datas | IdadeExata', description: 'Calcule o intervalo entre duas datas em anos, meses e dias, inclusive para períodos futuros.' };

    document.title = seo.title;
    let description = document.querySelector('meta[name="description"]');
    if (!description) {
      description = document.createElement('meta');
      description.setAttribute('name', 'description');
      document.head.appendChild(description);
    }
    description.setAttribute('content', seo.description);
    for (const [property, value] of [['og:title', seo.title], ['og:description', seo.description]]) {
      let tag = document.querySelector('meta[property="' + property + '"]');
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('property', property);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', value);
    }
  }, [mode]);

  const reset = () => {
    D(false);
    E('');
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    E('');
    if (!a) {
      E(mode === 'dates' ? 'Informe uma data inicial válida.' : 'Informe uma data de nascimento válida.');
      return;
    }
    if (mode !== 'age' && !b) {
      E(mode === 'dates' ? 'Informe uma data final válida.' : 'Informe a data de nascimento da segunda pessoa.');
      return;
    }
    if (mode !== 'dates' && compare(a, now) > 0) {
      E('A data de nascimento não pode estar no futuro.');
      return;
    }
    if (mode === 'compare' && b && compare(b, now) > 0) {
      E('A segunda data de nascimento não pode estar no futuro.');
      return;
    }
    D(true);
    history.replaceState({}, '', location.pathname + '?a=' + v1 + (v2 ? '&b=' + v2 : ''));
  };

  const share = async () => {
    const summary = mode === 'age' && a
      ? 'Minha idade é ' + ageAt(a, now).years + ' anos, ' + ageAt(a, now).months + ' meses e ' + ageAt(a, now).days + ' dias.'
      : a && b
        ? 'O intervalo entre as datas é de ' + diffExact(a, b).years + ' anos, ' + diffExact(a, b).months + ' meses e ' + diffExact(a, b).days + ' dias.'
        : '';
    if (navigator.share) {
      await navigator.share({ title: 'IdadeExata', text: summary, url: location.href });
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(summary + ' ' + location.href);
    }
  };

  const ageA = a && mode !== 'dates' ? ageAt(a, now) : null;
  const ageB = b && mode === 'compare' ? ageAt(b, now) : null;
  const daysA = a ? totalDays(a, now) : 0;
  const daysB = b && mode === 'compare' ? totalDays(b, now) : 0;
  const interval = a && b ? diffExact(a, b) : null;
  const intervalDays = a && b ? totalDays(a, b) : 0;

  return (
    <>
      <header className="top">
        <a className="brand" href="/">◷ Idade<span>Exata</span></a>
        <nav aria-label="Navegação principal">
          <a href="/calculadora-de-idade" aria-current={mode === 'age' ? 'page' : undefined}>Calcular idade</a>
          <a href="/comparar-idades" aria-current={mode === 'compare' ? 'page' : undefined}>Comparar idades</a>
          <a href="/diferenca-entre-datas" aria-current={mode === 'dates' ? 'page' : undefined}>Diferença entre datas</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <small>TEMPO É HISTÓRIA</small>
          <h1>{page.title}</h1>
          <p>{page.subtitle}</p>
        </section>

        <section className="panel">
          <form onSubmit={submit}>
            <div className="fields">
              <div className="person">
                <h2>{mode === 'age' ? 'SUA DATA' : mode === 'dates' ? 'DATA INICIAL' : 'PRIMEIRA PESSOA'}</h2>
                {mode === 'compare' && (
                  <label>Nome <small>opcional</small>
                    <input value={n1} onChange={event => N1(event.target.value)} placeholder="Ex.: Ana" maxLength={60} />
                  </label>
                )}
                <label>{mode === 'dates' ? 'Data de início' : 'Data de nascimento'}
                  <input required type="date" max={mode === 'dates' ? undefined : inputDate(now)} value={v1} onChange={event => { V1(event.target.value); reset(); }} />
                </label>
              </div>

              {mode !== 'age' && (
                <div className="person">
                  <h2>{mode === 'dates' ? 'DATA FINAL' : 'SEGUNDA PESSOA'}</h2>
                  {mode === 'compare' && (
                    <label>Nome <small>opcional</small>
                      <input value={n2} onChange={event => N2(event.target.value)} placeholder="Ex.: Pedro" maxLength={60} />
                    </label>
                  )}
                  <label>{mode === 'dates' ? 'Data de término' : 'Data de nascimento'}
                    <input required type="date" max={mode === 'dates' ? undefined : inputDate(now)} value={v2} onChange={event => { V2(event.target.value); reset(); }} />
                  </label>
                </div>
              )}
            </div>

            {mode === 'compare' && (
              <button type="button" className="swap" onClick={() => { V1(v2); V2(v1); N1(n2); N2(n1); reset(); }}>⇄ Inverter pessoas</button>
            )}
            {err && <p className="error" role="alert">{err}</p>}
            <div className="actions">
              <button className="primary">
                {mode === 'age' ? 'CALCULAR MINHA IDADE' : mode === 'dates' ? 'CALCULAR INTERVALO' : 'COMPARAR IDADES'} →
              </button>
              <button type="button" className="clear" onClick={() => { V1(''); V2(''); N1(''); N2(''); reset(); }}>Limpar</button>
            </div>
          </form>
        </section>

        {done && a && (
          <section className="results" aria-live="polite">
            <div className="result-head">
              <h2>{mode === 'age' ? 'Sua idade' : mode === 'dates' ? 'Duração do período' : 'Comparação das idades'}</h2>
              <button className="share" onClick={share}>Compartilhar</button>
            </div>

            {mode === 'age' && ageA && (
              <div className="result-card featured">
                <span>IDADE ATUAL</span>
                <strong>{ageA.years} anos, {ageA.months} meses e {ageA.days} dias</strong>
                <p>{daysA.toLocaleString('pt-BR')} dias vividos · {Math.floor(daysA / 7).toLocaleString('pt-BR')} semanas completas</p>
                <p>Próximo aniversário: {fmt(nextBirthday(a, now))} ({totalDays(now, nextBirthday(a, now))} dias restantes)</p>
                <p>Nascido em uma {weekday(a)} · Signo de {zodiac(a)}</p>
              </div>
            )}

            {mode === 'compare' && b && ageA && ageB && interval && (
              <>
                <div className="result-grid">
                  <article className="result-card">
                    <span>{n1.trim() || 'PESSOA 1'}</span>
                    <strong>{ageA.years}a {ageA.months}m {ageA.days}d</strong>
                    <p>{daysA.toLocaleString('pt-BR')} dias vividos · {zodiac(a)}</p>
                  </article>
                  <article className="result-card">
                    <span>{n2.trim() || 'PESSOA 2'}</span>
                    <strong>{ageB.years}a {ageB.months}m {ageB.days}d</strong>
                    <p>{daysB.toLocaleString('pt-BR')} dias vividos · {zodiac(b)}</p>
                  </article>
                </div>
                <div className="result-card featured">
                  <span>DIFERENÇA ENTRE OS NASCIMENTOS</span>
                  <strong>{interval.years} anos, {interval.months} meses e {interval.days} dias</strong>
                  <p>{intervalDays.toLocaleString('pt-BR')} dias de diferença</p>
                  <h3>{compare(a, b) === 0 ? 'As duas pessoas nasceram no mesmo dia!' : compare(a, b) < 0 ? (n1.trim() || 'A primeira pessoa') + ' nasceu primeiro.' : (n2.trim() || 'A segunda pessoa') + ' nasceu primeiro.'}</h3>
                </div>
              </>
            )}

            {mode === 'dates' && b && interval && (
              <>
                <div className="result-grid">
                  <article className="result-card">
                    <span>DATA INICIAL</span>
                    <strong>{fmt(a)}</strong>
                  </article>
                  <article className="result-card">
                    <span>DATA FINAL</span>
                    <strong>{fmt(b)}</strong>
                  </article>
                </div>
                <div className="result-card featured">
                  <span>TEMPO ENTRE AS DATAS</span>
                  <strong>{interval.years} anos, {interval.months} meses e {interval.days} dias</strong>
                  <p>{intervalDays.toLocaleString('pt-BR')} dias no total · {Math.floor(intervalDays / 7).toLocaleString('pt-BR')} semanas completas</p>
                  <h3>{compare(a, b) === 0 ? 'As datas são iguais.' : 'Intervalo calculado com base na duração real do calendário.'}</h3>
                </div>
              </>
            )}

            <div className="actions">
              <button className="primary" onClick={reset}>Novo cálculo</button>
              <button className="clear" onClick={share}>Copiar / compartilhar</button>
            </div>
          </section>
        )}

        <section className="info">
          <h2>{page.descriptionTitle}</h2>
          <p>{page.description}</p>
          <div className="info-grid">
            {page.tips.map(([heading, text]) => (
              <div key={heading}>
                <b>{heading}</b>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <b>Idade<span>Exata</span></b>
        <p>{mode === 'age' ? 'Sua história em cada dia vivido.' : mode === 'dates' ? 'Todo intervalo tem uma medida.' : 'Duas histórias. Uma diferença no tempo.'}</p>
        <small>© {now.year} IdadeExata</small>
      </footer>
    </>
  );
}

export default App;
