// Rotina de exemplo, de domingo a sábado. A rotina de cada pessoa fica só na conta dela.
{
const util = [['09:00', 'Trabalho'], ['18:00', 'Voltar para casa'], ['20:00', 'Tempo livre']];
const livre = [['10:00', 'Tempo livre']];
window.ROTINA_PADRAO = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((n, i) => ({
  n, c: n.slice(0, 3), foco: i % 6 ? 'Dia de trabalho' : 'Descanso', h: i % 6 ? 'Trabalho às 9h00' : 'Dia livre', r: i % 6 ? util : livre
}));
// Aceita só textos e horários válidos, sem marcação HTML.
window.lerRotina = a => {
  if (!Array.isArray(a) || a.length !== 7) return null;
  const t = s => typeof s === 'string' ? s.replace(/[<>&"]/g, '').slice(0, 80) : '';
  const dias = a.map(d => d && Array.isArray(d.r) ? {
    n: t(d.n), c: t(d.c), foco: t(d.foco), h: t(d.h), treino: d.treino ? 1 : 0, ag: d.ag ? 1 : 0,
    r: d.r.filter(x => Array.isArray(x) && /^\d\d:\d\d$/.test(x[0])).map(x => [x[0], t(x[1])])
  } : null);
  return dias.every(Boolean) ? dias : null;
};
}
