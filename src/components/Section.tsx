import type { ReactNode } from 'react';
export function Section({id,title,eyebrow,children}:{id:string;title:string;eyebrow?:string;children:ReactNode}) {
  return <section className="section" id={id}><div className="section-heading">{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2></div>{children}</section>;
}
