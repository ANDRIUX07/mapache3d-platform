import { createSupabaseServerClient } from "@/lib/supabase/server";

const money = (n: number) => new Intl.NumberFormat("es-GT", {style:"currency", currency:"GTQ"}).format(n);
const card = "rounded-2xl border border-fuchsia-400/20 bg-gradient-to-br from-fuchsia-950/25 to-zinc-950 p-5 sm:p-6";
const neon = "rounded-full bg-gradient-to-r from-fuchsia-700 to-[#ff38ee] shadow-[0_0_12px_#ed20cc70]";
type Metric = { label: string; value: number };
function Bars({title, rows, currency = false}: {title:string; rows:Metric[]; currency?:boolean}) {
  const peak = Math.max(1,...rows.map(row=>row.value));
  return <section className={card}>
    <h2 className="text-lg font-bold">{title}</h2>
    <dl className="mt-5 space-y-4">{rows.map(row=><div key={row.label}>
      <div className="flex justify-between gap-3"><dt className="text-sm text-white/75">{row.label}</dt>
        <dd className="font-bold tabular-nums">{currency ? money(row.value) : row.value}</dd></div>
      <div aria-hidden="true" className="mt-2 h-2 rounded-full bg-white/10"><div className={neon+" h-full"} style={{width:row.value/peak*100+"%"}}/></div>
    </div>)}</dl>
  </section>;
}

export default async function ReportsPage({searchParams}:{searchParams:Promise<{mes?:string}>}) {
  const {mes} = await searchParams;
  const current = new Date(Date.now()-21600000).toISOString().slice(0,7);
  const month = mes && /^20\d\d-(0[1-9]|1[0-2])$/.test(mes) && mes<=current ? mes : current;
  const db = await createSupabaseServerClient();
  const {data,error} = await db.rpc("mapache_dashboard",{p_month:month+"-01"});
  const dayCount = new Date(Date.UTC(Number(month.slice(0,4)), Number(month.slice(5)),0)).getUTCDate();
  const daily = Array.from({length:dayCount},(_,i)=>Number(data?.days?.[month+"-"+String(i+1).padStart(2,"0")] || 0));
  const peak = Math.max(1,...daily);
  return <main className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><h1 className="text-4xl font-black">Reportes</h1>
      <form className="flex items-center gap-3"><label className="text-sm">Mes <input type="month" name="mes" min="2000-01" max={current} defaultValue={month} className="rounded-lg border border-white/15 bg-zinc-900 px-2 py-2"/></label>
      <button className="rounded-lg bg-fuchsia-700 px-4 py-2 font-bold hover:bg-fuchsia-600">Ver mes</button></form></header>
    {error || !data ? <p role="alert">No se pudieron cargar los reportes. Volvé a intentar.</p> : <>
      <section className={card}><h2 className="text-lg font-bold">Ventas diarias de pedidos cerrados</h2>
        <p className="mt-2 text-3xl font-black tabular-nums text-fuchsia-300">{money(data.amount)}</p>
        <p className="mt-1 text-sm text-white/65">Por fecha de creación · sin envío · {data.count} pedidos</p>
        {data.count>0 ? <><div className="mt-6 flex h-32 items-end gap-1 border-b border-white/25">
          {daily.map((v,i)=><div key={i} title={`Día ${i+1} · ${money(v)}`} className={neon+" flex-1"} style={{height:v?Math.max(1,v/peak*100)+"%":0}}/>)}</div>
          <div className="flex justify-between text-xs text-white/60"><span>Día 1</span><span>{dayCount}</span></div>
          <details className="mt-4 text-sm"><summary className="cursor-pointer text-fuchsia-200">Ver importes por día</summary>
            <dl>{daily.map((v,i)=><div key={i} className="flex justify-between border-b border-white/10 py-1"><dt>Día {i+1}</dt><dd>{money(v)}</dd></div>)}</dl></details>
        </> : <p className="mt-6 text-sm text-white/60">Sin pedidos cerrados para el mes seleccionado.</p>}</section>
      <div className="grid gap-4 lg:grid-cols-2">
        <Bars title="Unidades en producción · hoy" rows={[
          {label:"Listas para producir",value:data.stages.confirmed||0},{label:"En proceso",value:data.stages.in_production||0},{label:"Impresas",value:data.stages.printed||0}
        ]}/>
        {data.kim && <Bars title="Comisiones de Kim" currency rows={[
          {label:"Pendientes hoy",value:data.kim.pending},{label:"A pagar hoy",value:data.kim.ready},{label:"Pagadas en el mes",value:data.kim.paid}
        ]}/>}
        <Bars title="Pedidos cerrados por canal · mes seleccionado" rows={(data.sync?["Web","App Mapache","Ale y Gaby"]:["Web","App Mapache"]).map(label=>({label,value:data.sources[label]||0}))}/>
      </div><p className="text-xs text-white/60">{data.sync?"Ale y Gaby · última sincronización "+new Date(data.sync).toLocaleString("es-GT",{timeZone:"America/Guatemala"}):"Ale y Gaby pendiente de sincronización."}</p>
    </>}
  </main>;
}
