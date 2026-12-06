import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Markdown({ children }) {
  return (
    <div className="prose prose-zinc max-w-none prose-headings:font-bold prose-h3:mt-5 prose-h3:text-base prose-p:leading-relaxed prose-a:text-peri prose-li:my-0.5">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: (p) => <a {...p} target="_blank" rel="noreferrer noopener" /> }}>{children}</ReactMarkdown>
    </div>
  );
}
