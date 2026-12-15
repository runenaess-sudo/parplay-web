import { Fragment } from 'react';
function Emphasis({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => part.startsWith('**') && part.endsWith('**')
    ? <strong key={index} className="font-semibold text-white">{part.slice(2, -2)}</strong> : <Fragment key={index}>{part}</Fragment>)}</>;
}
export default function DocumentBody({ text }: { text: string }) {
  return <div className="space-y-4 text-base leading-8 text-slate-100">{text.split(/\n\s*\n/).map((block, index) => {
    if (block.startsWith('### ')) return <h3 key={index} className="pt-2 text-lg font-semibold text-[#B7C9E3]">{block.slice(4)}</h3>;
    if (block.startsWith('- ')) return <ul key={index} className="list-disc space-y-2 pl-6 marker:text-[#B7C9E3]">{block.split('\n').map((line, i) => <li key={i}><Emphasis text={line.replace(/^- /, '')}/></li>)}</ul>;
    if (/^\d+\. /.test(block)) return <ol key={index} className="list-decimal space-y-2 pl-6 marker:text-[#B7C9E3]">{block.split('\n').map((line, i) => <li key={i}><Emphasis text={line.replace(/^\d+\. /, '')}/></li>)}</ol>;
    return <p key={index}><Emphasis text={block}/></p>;
  })}</div>;
}
