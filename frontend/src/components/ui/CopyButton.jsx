import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import Button from "./Button";

export default function CopyButton({ text, label = "Copy", variant = "soft", size = "sm" }) {
  const [done, setDone] = useState(false);
  return (
    <Button variant={variant} size={size} onClick={async () => {
      try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { toast.error("Couldn't copy"); }
    }}>
      {done ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}{done ? "Copied" : label}
    </Button>
  );
}
