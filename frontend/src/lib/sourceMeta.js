import { FileText, FileType, Github, Globe, Link2, NotebookPen, PlayCircle } from "lucide-react";

/** Visual identity per stored source type. */
export const SOURCE_META = {
  web: { icon: Globe, tone: "peri", label: "Web page" },
  youtube: { icon: PlayCircle, tone: "peach", label: "YouTube" },
  gdoc: { icon: FileText, tone: "mint", label: "Google Doc" },
  github: { icon: Github, tone: "lilac", label: "GitHub" },
  pdf: { icon: FileType, tone: "peach", label: "PDF" },
  docx: { icon: FileText, tone: "peri", label: "Word doc" },
  file: { icon: FileText, tone: "mint", label: "File" },
  text: { icon: NotebookPen, tone: "lilac", label: "Notes" },
};
export const metaFor = (type) => SOURCE_META[type] || SOURCE_META.web;

/** The four entry points shown in the "choose a source" picker. */
export const KINDS = [
  { key: "web", mode: "url", label: "Web link", sub: "Articles & blogs", icon: Link2, placeholder: "Paste an article or blog link", art: "radial-gradient(90% 90% at 20% 15%, #d9f6a8 0%, #eaf9d0 45%, #f6fbe9 100%)" },
  { key: "youtube", mode: "url", label: "Video", sub: "YouTube captions", icon: PlayCircle, placeholder: "Paste a YouTube link", art: "radial-gradient(90% 90% at 80% 15%, #ffd9bd 0%, #ffe9d8 50%, #fff5ec 100%)" },
  { key: "file", mode: "file", label: "Document", sub: "PDF, DOCX, TXT", icon: FileText, art: "radial-gradient(90% 90% at 20% 85%, #bfe9f5 0%, #d9eff8 50%, #eef8fc 100%)" },
  { key: "text", mode: "text", label: "Notes", sub: "Paste anything", icon: NotebookPen, art: "radial-gradient(90% 90% at 80% 85%, #d9c4f8 0%, #e7dafb 50%, #f4edfd 100%)" },
];
