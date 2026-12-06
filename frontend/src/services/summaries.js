import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

const keys = { list: (q) => ["summaries", { q }], one: (id) => ["summary", id], meta: ["meta"] };

export const useMeta = () => useQuery({ queryKey: keys.meta, queryFn: () => api("/meta"), staleTime: Infinity });

export const useSummaries = (q = "") =>
  useQuery({ queryKey: keys.list(q), queryFn: () => api(`/summaries?limit=50${q ? `&q=${encodeURIComponent(q)}` : ""}`), placeholderData: (p) => p });

export const useSummary = (id) => useQuery({ queryKey: keys.one(id), queryFn: () => api(`/summaries/${id}`) });

function useInvalidating(fn, { setOne } = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (data, vars) => {
      qc.invalidateQueries({ queryKey: ["summaries"] });
      if (setOne) setOne(qc, data, vars);
    },
  });
}

/** input: { mode: "url"|"text"|"file", url, text, title, file, options } */
export const useCreateSummary = () =>
  useInvalidating(({ mode, url, text, file, options }) => {
    const form = new FormData();
    if (mode === "url") form.append("url", url);
    if (mode === "text") form.append("text", text);
    if (mode === "file") form.append("file", file);
    form.append("options", JSON.stringify(options));
    return api("/summaries", { method: "POST", body: form });
  }, { setOne: (qc, d) => qc.setQueryData(keys.one(d._id), d) });

export const useRegenerate = (id) =>
  useInvalidating((options) => api(`/summaries/${id}/regenerate`, { method: "POST", body: { options } }),
    { setOne: (qc, d) => qc.setQueryData(keys.one(id), d) });

export const useUpdateSummary = () =>
  useInvalidating(({ id, ...patch }) => api(`/summaries/${id}`, { method: "PATCH", body: patch }),
    { setOne: (qc, d) => qc.setQueryData(keys.one(d._id), d) });

export const useDeleteSummary = () =>
  useInvalidating((id) => api(`/summaries/${id}`, { method: "DELETE" }), { setOne: (qc, _d, id) => qc.removeQueries({ queryKey: keys.one(id) }) });

export const useChat = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (message) => api(`/summaries/${id}/chat`, { method: "POST", body: { message } }),
    onMutate: async (message) => {
      await qc.cancelQueries({ queryKey: keys.one(id) });
      qc.setQueryData(keys.one(id), (d) => d && { ...d, chat: [...d.chat, { role: "user", content: message }] });
    },
    onSuccess: ({ chat }) => qc.setQueryData(keys.one(id), (d) => d && { ...d, chat }),
    onError: () => qc.invalidateQueries({ queryKey: keys.one(id) }),
  });
};

export const useClearChat = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api(`/summaries/${id}/chat`, { method: "DELETE" }),
    onSuccess: () => qc.setQueryData(keys.one(id), (d) => d && { ...d, chat: [] }),
  });
};
