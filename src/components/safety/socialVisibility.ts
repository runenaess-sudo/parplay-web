'use client';
import {useSyncExternalStore} from 'react';
import {supabaseBrowser as db} from '@/lib/supabase-browser';
// Ephemeral cache invalidation, scoped to the signed-in account. No polling.
let owner:string|null=null,hidden:ReadonlySet<string>=new Set();
const empty:ReadonlySet<string>=new Set(),listeners=new Set<()=>void>();
let stop:(()=>void)|undefined;
const notify=()=>listeners.forEach(fn=>fn());
function identity(next:string|null){if(next!==owner){owner=next;hidden=new Set();notify();}}
function subscribe(fn:()=>void){listeners.add(fn);if(listeners.size===1){let active=true,revision=0;void db.auth.getSession().then(({data})=>{if(active&&revision===0)identity(data.session?.user.id??null);});const {data}=db.auth.onAuthStateChange((_event,session)=>{revision++;identity(session?.user.id??null);});stop=()=>{active=false;data.subscription.unsubscribe();};}return()=>{listeners.delete(fn);if(!listeners.size){stop?.();stop=undefined;}};}
export function hideSocialAuthor(actor:string,author:string){if(owner===actor){hidden=new Set([...hidden,author]);notify();}}
export function useHiddenSocialAuthors(){return useSyncExternalStore(subscribe,()=>hidden,()=>empty);}
