import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Summary = {
  count: number; amount: number; active: number; sync: string | null;
  days: Record<string, number>; stages: Record<string, number>; sources: Record<string, number>;
  kim: {pending:number; ready:number; paid:number} | null;
  recent: {code:string; origin:string; day:string; amount:number}[];
};
const cash = (n:number) => new Intl.NumberFormat("es-GT",{style:"currency",currency:"GTQ"}).format(n);
const panel = "rounded-2xl border border-white/10 bg-white/[.035] p-5";
const labels = [["confirmed","Listas para producir"],["in_production","En proceso"],["printed","Impresas"]] as const;

export default async function AdminPage({searchParams}:{searchParams:Promise<{mes?:string}>}) {
  const {mes} = await searchParams;
  const current = new Date(Date.now()-21600000).toISOString().slice(0,7);
  const month = mes && /^20\d\d-(0[1-9]|1[0-2])$/.test(mes) && mes<=current ? mes : current;
  const db = await createSupabaseServerClient();
  const { data,error } = await db.rpc("mapache_dashboard",{p_month:month+"-01"});
  if(error || !data) return <section><h1 className="text-4xl font-black">Dashboard</h1><p role="alert" className="mt-4">No se pudo cargar el resumen operativo.</p></section>;
  const d:Summary = data;
  const nDays = new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5)),0)).getUTCDate();
  const days=Array.from({length:nDays},(_,i)=>d.days[month+"-"+String(i+1).padStart(2,"0")]||0);
  const maxDay=Math.max(1,...days), maxStage=Math.max(1,...Object.values(d.stages));
  return <main className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><h1 className="text-4xl font-black">Dashboard</h1>
      <form className="flex items-center gap-2"><label>Mes <input type="month" name="mes" max={current} defaultValue={month} className="rounded-lg bg-zinc-900 p-2"/></label><button className="rounded-lg bg-violet-700 px-3 py-2">Ver</button></form></header>
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[
      ["Ventas de pedidos cerrados",cash(d.amount)],["Pedidos cerrados",d.count],["Productos activos hoy",d.active],["Unidades en proceso hoy",d.stages.in_production||0]
    ].map(([label,value])=><div key={label} className={panel}><p className="text-sm text-white/65">{label}</p><strong className="mt-2 block text-3xl">{value}</strong></div>)}</section>
    <p className="text-sm text-white/60">{!d.sync && <strong className="block text-amber-200">Ale y Gaby está pendiente de conexión. Los totales incluyen la web y la app Mapache.</strong>}Ventas por fecha de creación del pedido, con descuento y sin envío. En pedidos mixtos de Ale y Gaby se incluye la parte de Mapache con descuento proporcional.</p>
    <div className="grid gap-4 lg:grid-cols-2"><section className={panel}><h2 className="mb-3 text-xl font-bold">Ventas por día</h2>
      {d.count>0?<><div className="flex h-32 items-end gap-px">{days.map((v,i)=><div key={i} tabIndex={0} aria-label={`Día ${i+1}: ${cash(v)}`} title={`Día ${i+1} · ${cash(v)}`} className="flex-1 rounded-t bg-violet-400" style={{height:v?Math.max(2,v/maxDay*100)+"%":"1px"}}/>)}</div><div className="flex justify-between text-xs text-white/55"><span>1</span><span>{nDays}</span></div></>:<p>Sin ventas cerradas en este mes.</p>}
      <div className="mt-4 flex flex-wrap gap-4 text-sm">{["Web","App Mapache","Ale y Gaby"].map(o=><span key={o}>{o} · {o==="Ale y Gaby" && !d.sync?"Sin sincronizar":(d.sources[o]||0)+" pedidos"}</span>)}</div></section>
    <section className={panel}><Link href="/admin/produccion" className="text-xl font-bold">Producción actual →</Link>
      {labels.map(([k,l])=><div key={k} className="mt-3"><div className="flex justify-between text-sm"><span>{l}</span><strong>{d.stages[k]||0} uds.</strong></div><div className="mt-1 h-2 rounded bg-white/10"><div className="h-full rounded bg-fuchsia-400" style={{width:(d.stages[k]||0)/maxStage*100+"%"}}/></div></div>)}</section></div>
    {d.kim&&<section className={panel}><h2 className="text-xl font-bold">Comisiones de Kim</h2><dl className="mt-4 grid gap-4 sm:grid-cols-3">{[["Pendientes hoy",d.kim.pending],["A pagar hoy",d.kim.ready],["Pagadas en el mes",d.kim.paid]].map(([label,v])=><div key={label}><dt className="text-white/60">{label}</dt><dd className="text-2xl font-bold">{cash(Number(v))}</dd></div>)}</dl></section>}
    <section className={panel}><h2 className="text-xl font-bold">Últimos pedidos cerrados del mes</h2><div className="overflow-x-auto"><table className="mt-3 w-full text-left text-sm"><thead><tr>{["Pedido","Origen","Fecha de creación","Venta Mapache"].map(t=><th className="py-2 pr-3" key={t}>{t}</th>)}</tr></thead><tbody>{d.recent.map(r=><tr key={r.origin+r.code+r.day} className="border-t border-white/10"><td className="py-2">{r.code}</td><td>{r.origin}</td><td>{r.day}</td><td>{cash(r.amount)}</td></tr>)}</tbody></table></div>{!d.count&&<p className="py-3">Sin pedidos cerrados.</p>}
    <p className="mt-3 text-xs text-white/55">{d.sync?"Última sincronización de Ale y Gaby: "+new Date(d.sync).toLocaleString("es-GT",{timeZone:"America/Guatemala"}):"Sin sincronización de Ale y Gaby."}</p></section>
  </main>;
}
