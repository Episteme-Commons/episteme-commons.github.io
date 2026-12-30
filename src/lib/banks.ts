// Question banks, read at build time.
export type Question={id:string;outcome:string;quick:boolean;level?:2|3|4;figure?:{draw:string;args?:Record<string,string>};decimals?:number;type:'choice'|'number';prompt:string;working:string;options?:{text:string;why?:string}[];vars?:Record<string,number[]>;answer?:string;unit?:string;mistakes?:{value:string;why?:string}[]};
export type Bank={lesson:string;review:string;questions:Question[]};
export const banks=Object.values(import.meta.glob('../../curriculum/questions/*.json',{eager:true,import:'default'})) as Bank[];
export const bankOf=(id:string)=>banks.find(b=>b.lesson===id);
