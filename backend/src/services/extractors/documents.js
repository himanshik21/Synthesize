import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";
import { ApiError } from "../../utils/ApiError.js";
import { clean } from "../../utils/helpers.js";

export async function parsePdf(buffer) {
  try {
    const data = await pdfParse(buffer);
    return { title: data.info?.Title || undefined, author: data.info?.Author || undefined, text: clean(data.text) };
  } catch {
    throw ApiError.unprocessable("Couldn't read that PDF. It may be scanned (image only) or encrypted.");
  }
}

export async function parseDocx(buffer) {
  try {
    const { value } = await mammoth.extractRawText({ buffer });
    return { text: clean(value) };
  } catch {
    throw ApiError.unprocessable("Couldn't read that Word document.");
  }
}

/** Dispatch on file name / mime type. Returns { type, title?, text }. */
export async function parseFile({ buffer, name = "", mime = "" }) {
  const lower = name.toLowerCase();
  if (mime === "application/pdf" || lower.endsWith(".pdf")) return { type: "pdf", ...(await parsePdf(buffer)) };
  if (lower.endsWith(".docx") || mime.includes("wordprocessingml")) return { type: "docx", ...(await parseDocx(buffer)) };
  if (/\.(txt|md|markdown|csv|json|srt|vtt|html?)$/.test(lower) || mime.startsWith("text/")) {
    return { type: "file", text: clean(buffer.toString("utf8")) };
  }
  throw ApiError.badRequest("Unsupported file type. Use PDF, DOCX, TXT, MD, SRT or VTT.");
}
