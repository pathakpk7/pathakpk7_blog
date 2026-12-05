import React from "react";
import { AlertCircle, CheckCircle, Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface CalloutProps {
  children: React.ReactNode;
  type?: "info" | "success" | "warning" | "error";
  title?: string;
}

export function Callout({ children, type = "info", title }: CalloutProps) {
  const icons = {
    info: <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />,
    success: <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />,
  };

  const bgStyles = {
    info: "bg-blue-500/10 border-blue-500/20 text-blue-950 dark:text-blue-200",
    success: "bg-emerald-500/10 border-emerald-500/20 text-emerald-950 dark:text-emerald-200",
    warning: "bg-amber-500/10 border-amber-500/20 text-amber-950 dark:text-amber-200",
    error: "bg-rose-500/10 border-rose-500/20 text-rose-950 dark:text-rose-200",
  };

  return (
    <div className={cn("flex items-start space-x-3 my-6 p-4 rounded-2xl border backdrop-blur-md text-sm leading-relaxed", bgStyles[type])}>
      {icons[type]}
      <div className="space-y-1">
        {title && <p className="font-semibold text-base tracking-tight">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}

export function CustomQuote({ children, author, citation }: { children: React.ReactNode; author?: string; citation?: string }) {
  return (
    <figure className="my-8 pl-6 border-l-2 border-blue-600 dark:border-blue-400 space-y-2">
      <blockquote className="font-serif-editorial italic text-xl text-foreground leading-relaxed">
        {children}
      </blockquote>
      {(author || citation) && (
        <figcaption className="text-xs text-muted-foreground font-sans not-italic font-medium">
          — {author} {citation && <span className="text-muted-foreground/70">({citation})</span>}
        </figcaption>
      )}
    </figure>
  );
}

export function CustomFigure({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure className="my-8 space-y-2">
      <div className="relative w-full rounded-2xl overflow-hidden bg-slate-950/80 border border-border flex items-center justify-center shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover blur-xl scale-125 opacity-25 pointer-events-none"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="relative z-10 w-full h-auto max-h-[600px] object-contain rounded-2xl mx-auto"
          loading="lazy"
        />
      </div>
      {caption && (
        <figcaption className="text-center text-xs text-muted-foreground italic font-serif">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function CustomTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="my-6 overflow-x-auto rounded-2xl spatial-inset">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border text-foreground uppercase tracking-wider text-xs font-semibold">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="px-4 py-3">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, rIdx) => (
            <tr key={rIdx} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              {row.map((cell, cIdx) => (
                <td key={cIdx} className="px-4 py-3 font-normal">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const mdxComponents = {
  Callout,
  Quote: CustomQuote,
  Figure: CustomFigure,
  Table: CustomTable,
};
