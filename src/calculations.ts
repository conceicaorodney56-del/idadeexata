export type DateParts={year:number;month:number;day:number}; export type Age={years:number;months:number;days:number};
export function daysInMonth(y:number,m:number){return new Date(Date.UTC(y,m,0)).getUTCDate();}
export function parseDate(v:string):DateParts|null{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);if(!m)return null;const p={year:+m[1],month:+m[2],day:+m[3]};return p.year>=1&&p.month>=1&&p.month<=12&&p.day>=1&&p.day<=daysInMonth(p.year,p.month)?p:null;}
export function compare(a:DateParts,b:DateParts){return a.year-b.year||a.month-b.month||a.day-b.day;}
export function addYears(p:DateParts,n:number):DateParts{const y=p.year+n;return {...p,year:y,day:Math.min(p.day,daysInMonth(y,p.month))};}
export function addMonths(p:DateParts,n:number):DateParts{const i=p.year*12+p.month-1+n,y=Math.floor(i/12),m=i-y*12+1;return {year:y,month:m,day:Math.min(p.day,daysInMonth(y,m))};}
export function utc(p:DateParts){return Date.UTC(p.year,p.month-1,p.day);}
export function addDays(p:DateParts,n:number):DateParts{const d=new Date(utc(p)+n*86400000);return {year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate()};}
export function totalDays(a:DateParts,b:DateParts){return Math.abs(Math.round((utc(b)-utc(a))/86400000));}
export function ageAt(b:DateParts,r:DateParts):Age{if(compare(b,r)>0)throw Error('Data futura');let y=r.year-b.year,c=addYears(b,y);if(compare(c,r)>0){y--;c=addYears(b,y);}let m=(r.year-c.year)*12+r.month-c.month,mc=addMonths(c,m);if(compare(mc,r)>0){m--;mc=addMonths(c,m);}return {years:y,months:m,days:totalDays(mc,r)};}
export function diffExact(a:DateParts,b:DateParts):Age{const [old,young]=compare(a,b)<=0?[a,b]:[b,a];return ageAt(old,young);}
export function leap(y:number){return y%4===0&&(y%100!==0||y%400===0);}
export function nextBirthday(b:DateParts,t:DateParts):DateParts{let p={year:t.year,month:b.month,day:b.month===2&&b.day===29&&!leap(t.year)?28:b.day};if(compare(p,t)<0){p={...p,year:p.year+1};if(b.month===2&&b.day===29&&!leap(p.year))p.day=28;}return p;}
export function weekday(p:DateParts){return new Intl.DateTimeFormat('pt-BR',{weekday:'long',timeZone:'UTC'}).format(new Date(utc(p)));}
export function zodiac(p:DateParts){const x=p.month*100+p.day;const signs:[[number,string],[number,string],[number,string],[number,string],[number,string],[number,string],[number,string],[number,string],[number,string],[number,string],[number,string],[number,string],[number,string]]=[[120,'Capricórnio'],[219,'Aquário'],[321,'Peixes'],[420,'Áries'],[521,'Touro'],[621,'Gêmeos'],[723,'Câncer'],[823,'Leão'],[923,'Virgem'],[1023,'Libra'],[1122,'Escorpião'],[1222,'Sagitário'],[1232,'Capricórnio']];return signs.find(s=>x<s[0])?.[1]??'Capricórnio';}
export function fmt(p:DateParts){return new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(utc(p)));}
export function today():DateParts{const d=new Date();return {year:d.getFullYear(),month:d.getMonth()+1,day:d.getDate()};}
export function inputDate(p:DateParts){return [p.year,String(p.month).padStart(2,'0'),String(p.day).padStart(2,'0')].join('-');}