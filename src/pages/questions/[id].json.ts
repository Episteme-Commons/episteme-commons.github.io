import {banks} from '../../lib/banks';
export const getStaticPaths=()=>banks.map(bank=>({params:{id:bank.lesson.toLowerCase()},props:{bank}}));
export const GET=({props}:any)=>new Response(JSON.stringify({lesson:props.bank.lesson,questions:props.bank.questions}),{headers:{'content-type':'application/json'}});
