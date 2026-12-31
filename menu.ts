const entries = [
  ["Pineapple",460,860,"Fruity"], ["Strawberry",460,860,"Fruity"],
  ["Blueberry",460,860,"Fruity"], ["Mixed Berry",460,860,"Fruity"],
  ["Choco Strawberry",460,860,"Chocolate"], ["Choco Pineapple",460,860,"Chocolate"],
  ["Chocolate",460,860,"Chocolate"], ["Creamy Vanilla",460,860,"Classics"],
  ["Choco Chips",460,860,"Chocolate"], ["Black Forest",460,860,"Classics"],
  ["White Forest",460,860,"Classics"], ["Choco Truffle",460,860,"Chocolate"],
  ["Ras Malai",470,870,"Indian specialities"], ["Ferrero Rocher",550,950,"Chocolate"],
  ["Choco Hazel",550,950,"Chocolate"], ["Choco Nutella",550,950,"Chocolate"],
  ["Rose Pistachio",550,950,"Indian specialities"], ["American Dry Fruit",460,860,"Classics"],
  ["Royal Cassata",480,880,"Classics"], ["Kaju Katli",570,970,"Indian specialities"],
  ["Royal Rabadi",530,930,"Indian specialities"], ["Butterscotch Caramel",460,860,"Classics"],
  ["Raffaello",470,870,"Classics"],
] as const;
export const menu = entries.map(([name,half,kilo,group],index)=>({id:index+1,name,half,kilo,group}));
export const groups = ["All cakes","Fruity","Chocolate","Classics","Indian specialities"] as const;
export type Size = "500g" | "1kg";
export type Line = {id:number; size:Size; quantity:number};
export type Snapshot = Line & {name:string; price:number};
export const sizeLabel = (size:Size) => size === "500g" ? "500 g" : "1 kg";
export const currency = (n:number) => "₹" + n.toLocaleString("en-IN");
export const fee = (zone:string) => zone === "gnfc" ? 0 : 50;
export const statusList = ["New","Confirmed","Delivered"] as const;
export type OrderStatus = typeof statusList[number];
export function priceItem(line:Line): Snapshot {
  const cake = menu.find(c=>c.id===line.id)!;
  return {...line,name:cake.name,price:line.size==="500g"?cake.half:cake.kilo};
}
export function localDay(now=Date.now()) {
  return new Date(now+19800000).toISOString().slice(0,10);
}
export function firstDeliveryDay(now=Date.now()){
  const local = new Date(now+19800000);
  if(local.getUTCHours()*60+local.getUTCMinutes() >= 19*60+30) local.setUTCDate(local.getUTCDate()+1);
  if(local.getUTCDay()===0) local.setUTCDate(local.getUTCDate()+1);
  return local.toISOString().slice(0,10);
}
export function validDay(value:string) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<firstDeliveryDay()) return false;
  const d=new Date(value+"T00:00:00Z");
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value&&d.getUTCDay()!==0;
}
export const formatDay = (d:string) => new Date(d+"T12:00:00+05:30").toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",timeZone:"Asia/Kolkata"});
