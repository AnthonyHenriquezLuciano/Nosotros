"use client";

import {useEffect,useId,useRef,type ReactNode} from "react";

export function Modal({titulo,subtitulo,icono,alCerrar,bloqueado=false,children,ancho="normal"}:{
  titulo:string; subtitulo?:string; icono?:ReactNode; alCerrar:()=>void;
  bloqueado?:boolean; children:ReactNode; ancho?:"normal"|"amplio";
}) {
  const ref=useRef<HTMLDialogElement>(null);
  const tituloId=useId();
  const descripcionId=useId();
  useEffect(()=>{
    const dialog=ref.current;
    const previo=document.activeElement instanceof HTMLElement?document.activeElement:null;
    const overflow=document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow="hidden";
    return ()=>{
      dialog?.close();
      document.body.style.overflow=overflow;
      if(previo?.isConnected)previo.focus({preventScroll:true});
    };
  },[]);
  return <dialog ref={ref} aria-labelledby={tituloId} aria-describedby={subtitulo?descripcionId:undefined}
    onCancel={e=>{e.preventDefault();if(!bloqueado)alCerrar();}}
    className={`nosotros-modal ${ancho==="amplio"?"nosotros-modal-amplio":""}`}>
      <div className="flex max-h-[inherit] min-h-0 flex-col overflow-hidden rounded-[inherit] bg-white">
        <header className="flex shrink-0 items-start gap-3 border-b border-linea bg-gradient-to-br from-marfil to-white px-5 py-5 sm:px-7 sm:py-6">
          {icono?<div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-salvia-claro text-bosque">{icono}</div>:null}
          <div className="min-w-0 flex-1">
            <h2 id={tituloId} className="break-words text-xl font-extrabold tracking-tight text-carbon sm:text-2xl">{titulo}</h2>
            {subtitulo?<p id={descripcionId} className="mt-1 text-xs leading-relaxed text-suave sm:text-sm">{subtitulo}</p>:null}
          </div>
          <button type="button" aria-label="Cerrar ventana" disabled={bloqueado} onClick={alCerrar} className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-suave shadow-sm ring-1 ring-linea transition hover:bg-arena focus-visible:outline-2 focus-visible:outline-bosque disabled:opacity-40">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
          </button>
        </header>
        {children}
      </div>
    </dialog>;
}
