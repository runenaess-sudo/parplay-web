'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {supabaseBrowser as db} from '@/lib/supabase-browser';
import {usePublicLanguage} from '@/legal/usePublicLanguage';
import CommunityModal from '../community/CommunityModal';
import copy,{reportReasons} from './copy';
import {hideSocialAuthor,useHiddenSocialAuthors} from './socialVisibility';
type Target={type:'profile'|'community_post'|'status_update'|'status_comment'|'video'|'message';id:string};
const button='min-h-11 rounded-lg border border-white/20 px-3 py-2 text-sm text-[#B7C9E3] disabled:opacity-40';
type Props={target:Target;authorId?:string;onBlocked?:()=>void;reportButton?:boolean};
export default function SocialSafetyActions(props:Props){return <SafetyActions key={props.target.type+props.target.id} {...props}/>;}
function SafetyActions({target,authorId,onBlocked,reportButton=false}:Props){
 useHiddenSocialAuthors();
 const {language}=usePublicLanguage(),c=copy[language].safety,router=useRouter();
 const [user,setUser]=useState<string|null>(null),[open,setOpen]=useState(false),[reason,setReason]=useState(''),[description,setDescription]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const lock=useRef(false),generation=useRef(0),identity=useRef<string|null>(null);
 useEffect(()=>{let alive=true;const initial=generation.current;void db.auth.getSession().then(({data})=>{if(alive&&initial===generation.current){identity.current=data.session?.user.id??null;setUser(identity.current);}});const {data}=db.auth.onAuthStateChange((_event,session)=>{const next=session?.user.id??null;if(next!==identity.current){identity.current=next;generation.current++;setUser(next);setOpen(false);setNotice('');}});const cancel=()=>{alive=false;generation.current++;data.subscription.unsubscribe();};return cancel;},[]);
 if(authorId&&authorId===user)return null;
 const authenticated=()=>{if(user)return true;router.push('/login?returnTo='+encodeURIComponent(window.location.pathname));return false;};
 const report=()=>{if(!authenticated()||lock.current)return;setReason('');setDescription('');setNotice('');setOpen(true);};
 const run=async(block:boolean)=>{if(lock.current||!authenticated()||(!block&&!reason))return;if(block&&!window.confirm(c.blockTitle+' '+c.blockBody))return;lock.current=true;setBusy(true);setNotice('');const ticket=generation.current,actor=identity.current;
  try{const {data,error}=block?await db.rpc('block_social_target_v1',{p_type:target.type,p_target:target.id}):await db.rpc('report_social_target_v1',{p_type:target.type,p_target:target.id,p_reason:reason,p_description:description});if(error)throw error;if(typeof data!=='string')throw new Error('UNCONFIRMED');if(ticket===generation.current&&actor===identity.current){setOpen(false);setNotice(block?c.blocked:c.success);if(block){if(actor)hideSocialAuthor(actor,data);onBlocked?.();}}}
  catch(error){if(ticket===generation.current)setNotice((error as {code?:string}).code==='54000'?c.rateLimit:c.error);}
  finally{lock.current=false;setBusy(false);}
 };
 return <div className="my-2 text-sm">{reportButton&&<button type="button" className={button} disabled={busy} onClick={report}>{c.report}</button>}<details className="inline-block"><summary aria-label={c.menu} className={button+' cursor-pointer list-none'}>•••</summary><div className="flex flex-wrap gap-2 rounded-lg bg-[#2C323A] p-2"><button type="button" className={button} disabled={busy} onClick={report}>{c.report}</button><button type="button" className={button+' text-red-300'} disabled={busy} onClick={()=>void run(true)}>{c.block}</button></div></details>
 {!open&&notice&&<p role="status" className="mt-2 text-[#B7C9E3]">{notice}</p>}
 {open&&<CommunityModal title={c.report} surfaceClassName="bg-[#202328] [&_h2]:text-[#E6C477]" closeLabel={c.cancel} onClose={()=>{if(!lock.current)setOpen(false);}}><form className="space-y-4 rounded-xl bg-[#2C323A] p-4" onSubmit={e=>{e.preventDefault();void run(false);}}><label className="block">{c.reason}<select required disabled={busy} value={reason} onChange={e=>setReason(e.target.value)} className="mt-2 block w-full rounded bg-[#202328] p-3 text-white"><option value="">—</option>{reportReasons.map(value=><option key={value} value={value}>{c.reasons[value]}</option>)}</select></label><label className="block">{c.description}<textarea maxLength={2000} disabled={busy} value={description} onChange={e=>setDescription(e.target.value)} className="mt-2 block min-h-28 w-full rounded bg-[#202328] p-3 text-white"/></label><Link className="text-[#B7C9E3] underline" href="/community-guidelines" target="_blank" rel="noopener noreferrer">{c.guidelines}</Link>{notice&&<p role="alert">{notice}</p>}<div className="flex gap-2"><button className={button} disabled={busy||!reason}>{busy?c.loading:c.submit}</button><button type="button" className={button} disabled={busy} onClick={()=>setOpen(false)}>{c.cancel}</button></div></form></CommunityModal>}
 </div>;
}
