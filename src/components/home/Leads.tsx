import { leads } from "@/content/home";

const Phone = () => <svg viewBox="0 0 24 24" aria-hidden><path d="M5 4h4l1.6 4.2-2.3 1.6a12 12 0 0 0 5.9 5.9l1.6-2.3L20 15v4a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4zM15 4l5 5M20 4l-5 5" /></svg>;

/* The same three sample leads twice: scattered on the left, each with a next step, a person and a date on the right.
   Row by row, so nobody has to drag or click to understand it. */
export function Leads() {
  return (
    <section id="every-morning" aria-label={`${leads.before}. ${leads.after}.`} className="leads">
      <div className="was">
        <h2>{leads.before}</h2>
        <ul>
          <li><p className="was-call"><Phone /><span><b>Missed call</b>{leads.rows[0].from}</span></p></li>
          <li><p className="was-text"><span>{leads.rows[1].from}</span></p></li>
          <li><p className="was-sheet">{leads.rows[2].from.split(" | ").map((c) => <span key={c}>{c}</span>)}</p></li>
        </ul>
      </div>
      <div className="now">
        <h2>{leads.after}<small>{leads.note}</small></h2>
        <ul>
          {leads.rows.map((r) => (
            <li key={r.deal}>
              <i aria-hidden><svg viewBox="0 0 16 16"><path d="M3 8h9.5M8.5 4l4 4-4 4" /></svg></i>
              <b>{r.deal}</b><span>{r.step}</span><em>{r.who}</em><em>{r.when}</em>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
