/** Oddiy ' belgisini to'g'ri o'zbek lotin belgilariga aylantiradi: oʻ, gʻ va tutuq ʼ. */
export const uz = (s: string) => s.replace(/([oOgG])['’‘`]/g, '$1\u02BB').replace(/([a-zA-Z])['’‘`]/g, '$1\u02BC');
export const num = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
const MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
export const dayMonth = (d: Date) => `${d.getDate()}-${MON[d.getMonth()]}`;
export function when(d: Date, now = new Date()) {
  const hhmm = `${String(d.getHours()).padStart(2, '0')}:00`, a = new Date(now); a.setHours(0, 0, 0, 0); const n = Math.floor((+d - +a) / 864e5);
  return n <= 0 ? `bugun ${hhmm} dan keyin` : n === 1 ? `ertaga ${hhmm} dan keyin` : `${dayMonth(d)} kuni`;
}
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
