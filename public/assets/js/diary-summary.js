// Monthly summary above the log: hours trained, and the share of days with meals logged.
(function () {
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const shortDate = d => MONTHS[Number(d.slice(5, 7)) - 1] + ' ' + Number(d.slice(8, 10));
  const length = min => { const m = Math.round(min); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : ''); };

  // Dates are local YYYY-MM-DD strings, so plain string comparison orders them.
  function summarize(data, today) {
    const year = Number(today.slice(0, 4)), month = Number(today.slice(5, 7)) - 1, day = Number(today.slice(8, 10));
    const types = data.types || {}, labels = data.labels || {};
    const byDay = {};
    for (const meal of data.meals) {
      const d = byDay[meal.date] ||= { date: meal.date, kcal: 0, protein: 0 };
      d.kcal += meal.nutrition.calories_kcal; d.protein += meal.nutrition.protein_g;
    }
    const firstMeal = Object.keys(byDay).sort()[0];
    return MONTHS.map((_, m) => {
      const prefix = year + '-' + String(m + 1).padStart(2, '0');
      const future = m > month;
      const sofar = future ? 0 : m === month ? day : new Date(year, m + 1, 0).getDate();
      const sessions = data.workouts
        .filter(w => w.status === 'completed' && w.date.startsWith(prefix))
        .sort((a, b) => a.date < b.date ? -1 : 1)
        .map(w => {
          const type = labels[(types[w.id] || {}).type || 'gym'] || {};
          const meters = type.exercise ? w.details.filter(x => x.exercise === type.exercise).reduce((sum, x) => sum + (x.distance_meters || 0), 0) : 0;
          return { date: w.date, label: type.label || 'Gym', km: meters / 1000, minutes: w.duration_minutes == null ? null : w.duration_minutes };
        });
      const unknownDurations = sessions.filter(s => s.minutes === null).length;
      const minutes = sessions.reduce((sum, s) => sum + (s.minutes === null ? 0 : s.minutes), 0);
      const mealDays = Object.values(byDay).filter(d => d.date.startsWith(prefix) && d.date <= today).sort((a, b) => a.date < b.date ? -1 : 1);
      const tracked = Boolean(firstMeal) && firstMeal.slice(0, 7) <= prefix;
      return { m, current: m === month, future, sessions, hours: minutes / 60, unknownDurations, mealDays, logged: mealDays.length, sofar, share: tracked && sofar ? mealDays.length / sofar : 0, tracked, firstMeal };
    });
  }

  const hours = h => h ? (h < 10 ? (Math.round(h * 10) / 10).toFixed(1) : String(Math.round(h))) : '0';
  // A plus marks a partial total; an all-unknown month must not look like zero training.
  const trainingValue = o => o.unknownDurations ? (o.unknownDurations === o.sessions.length ? '?' : hours(o.hours) + '+') : hours(o.hours);
  const percent = v => Math.round(v * 100) + '%';

  // What went into one square: a heading, then one line per session or logged day.
  function explain(o, row) {
    if (row === 'training') {
      const unknown = o.unknownDurations || 0;
      const head = LONG[o.m] + ' · ' + (unknown
        ? (unknown === o.sessions.length ? 'Duration unknown' : hours(o.hours) + ' known hours') + ' · ' + unknown + ' session' + (unknown === 1 ? '' : 's') + ' with unknown duration'
        : hours(o.hours) + ' hours');
      if (!o.sessions.length) return { head, lines: ['No training logged.'] };
      return { head, lines: o.sessions.map(s => shortDate(s.date) + ' — ' + s.label + (s.km ? ' ' + (Math.round(s.km * 10) / 10) + ' km' : '') + ' · ' + (s.minutes === null ? 'Duration unknown' : length(s.minutes))) };
    }
    if (!o.tracked) return { head: LONG[o.m] + ' · 0%', lines: ['No meals logged. Meal logging started ' + shortDate(o.firstMeal) + '.'] };
    const head = LONG[o.m] + ' · ' + percent(o.share) + ', ' + o.logged + ' of ' + o.sofar + ' days';
    if (!o.logged) return { head, lines: ['No meals logged.'] };
    return { head, lines: o.mealDays.map(d => shortDate(d.date) + ' — ' + Math.round(d.kcal).toLocaleString('en-US') + ' kcal / ' + Math.round(d.protein) + ' g') };
  }

  // A plain table, one row per month so far. The square-by-square details stay in explain().
  function render(host, months, year) {
    const table = document.createElement('table');
    const caption = table.createCaption(); caption.textContent = 'Monthly summary, ' + year;
    const row = (parent, tag, cells) => {
      const tr = document.createElement('tr');
      cells.forEach((text, i) => {
        const cell = document.createElement(i ? tag : 'th');
        if (cell.tagName === 'TH') cell.scope = tag === 'th' ? 'col' : 'row';
        cell.textContent = text; tr.appendChild(cell);
      });
      parent.appendChild(tr);
    };
    row(table.createTHead(), 'th', ['Month', 'Training hours', 'Days with meals logged']);
    const body = table.createTBody();
    months.filter(o => !o.future).forEach(o => row(body, 'td', [LONG[o.m], trainingValue(o), percent(o.share)]));
    host.replaceChildren(table);
  }

  if (typeof module !== 'undefined') { module.exports = { summarize, explain, trainingValue }; return; }

  const host = document.getElementById('log-chart'), source = document.getElementById('log-chart-data');
  if (!host || !source) return;
  const data = JSON.parse(source.textContent);
  const now = new Date();
  const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  render(host, summarize(data, today), now.getFullYear());
})();
