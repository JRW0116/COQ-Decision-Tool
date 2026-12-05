import {getUser, verifyRequestOrigin} from '@netlify/identity';
import {getDatabase} from '@netlify/database';
const keys=['prevention','escape','internal-units','affected-units'];
export function validateInputs(input) {
 if(!input || typeof input !== 'object' || Array.isArray(input)) return null;
 const clean={};
 for(const key of keys){const value=input[key] ?? ''; if(typeof value !== 'string' || value.length>50) return null; clean[key]=value;}
 for(const key of keys){if(clean[key]!=='' && (!Number.isFinite(Number(clean[key])) || Number(clean[key])<0)) return null;}
 for(const key of ['escape','internal-units','affected-units']){if(clean[key]!=='' && !/^\d{1,9}$/.test(clean[key])) return null;}
 if(clean.escape!=='' && Number(clean.escape)>100) return null;
 if(clean.prevention!=='' && (!Number.isFinite(Number(clean.prevention)*100000) || Number(clean.prevention)>1e100)) return null;
 return clean;
}
export default async (request) => {
 const user=await getUser(); if(!user) return new Response('Please sign in.',{status:401});
 const db=getDatabase();
 if(request.method==='GET') {
  const rows=user.roles?.includes('admin') ? await db.sql`SELECT id, owner_email, inputs, created_at FROM coq_estimates ORDER BY created_at DESC LIMIT 500` : await db.sql`SELECT id, owner_email, inputs, created_at FROM coq_estimates WHERE owner_id = ${user.id} ORDER BY created_at DESC LIMIT 500`;
  return Response.json({records:rows,admin:user.roles?.includes('admin')===true},{headers:{'Cache-Control':'no-store'}});
 }
 if(request.method!=='POST') return new Response('Method not allowed',{status:405});
 try {verifyRequestOrigin(request);} catch {return new Response('Forbidden',{status:403});}
 let input; try {input=validateInputs(await request.json());} catch {return new Response('Invalid request',{status:400});}
 if(!input || !user.email) return new Response('Invalid inputs',{status:400});
 await db.sql`INSERT INTO coq_estimates (owner_id,owner_email,inputs) VALUES (${user.id},${user.email},${JSON.stringify(input)}::jsonb)`;
 return Response.json({saved:true},{headers:{'Cache-Control':'no-store'}});
};
