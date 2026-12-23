import { useState } from "react";
import { Check, Copy, Delete } from "lucide-react";
import { useCopy } from "./useCopy";

const OPS = { add: "+", sub: "−", mul: "×", div: "÷" };

function toNumber(s) {
  const n = parseFloat(String(s).replace(",", "."));
  return isFinite(n) ? n : 0;
}

function toDisplay(n) {
  if (!isFinite(n)) return "Error";
  const r = Math.round(n * 1e10) / 1e10;
  return String(r).replace(".", ",");
}

function apply(a, b, op) {
  switch (op) {
    case "add":
      return a + b;
    case "sub":
      return a - b;
    case "mul":
      return a * b;
    case "div":
      return b === 0 ? NaN : a / b;
    default:
      return b;
  }
}

const KEYS = [
  [
    { k: "clear", label: "AC", kind: "fn" },
    { k: "back", kind: "fn" },
    { k: "pct", label: "%", kind: "fn" },
    { k: "div", label: "÷", kind: "op" },
  ],
  [{ k: "7" }, { k: "8" }, { k: "9" }, { k: "mul", label: "×", kind: "op" }],
  [{ k: "4" }, { k: "5" }, { k: "6" }, { k: "sub", label: "−", kind: "op" }],
  [{ k: "1" }, { k: "2" }, { k: "3" }, { k: "add", label: "+", kind: "op" }],
  [
    { k: "sign", label: "±", kind: "fn" },
    { k: "0" },
    { k: "comma", label: "," },
    { k: "eq", label: "=", kind: "eq" },
  ],
];

const KIND_CLASS = {
  fn: "bg-card border border-border text-primary hover:bg-muted",
  op: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  eq: "bg-primary text-primary-foreground hover:bg-primary/90",
  digit: "bg-muted text-foreground hover:bg-muted/70",
};

export default function CalculadoraComun() {
  const [display, setDisplay] = useState("0");
  const [acc, setAcc] = useState(null);
  const [op, setOp] = useState(null);
  const [fresh, setFresh] = useState(true);
  const [expr, setExpr] = useState("");
  const { copied, copy } = useCopy();

  const reset = () => {
    setDisplay("0");
    setAcc(null);
    setOp(null);
    setFresh(true);
    setExpr("");
  };

  const digit = (d) => {
    if (display === "Error") {
      setDisplay(d);
      setAcc(null);
      setOp(null);
      setFresh(false);
      setExpr("");
      return;
    }
    if (fresh) {
      setDisplay(d);
      setFresh(false);
      return;
    }
    if (display.replace(/[^0-9]/g, "").length >= 12) return;
    setDisplay(display === "0" ? d : display + d);
  };

  const comma = () => {
    if (fresh) {
      setDisplay("0,");
      setFresh(false);
      return;
    }
    if (!display.includes(",") && display !== "Error") setDisplay(display + ",");
  };

  const back = () => {
    if (fresh || display === "Error") return;
    const next = display.slice(0, -1);
    setDisplay(next === "" || next === "-" ? "0" : next);
  };

  const pct = () => {
    if (display === "Error") return;
    setDisplay(toDisplay(toNumber(display) / 100));
    setFresh(false);
  };

  const sign = () => {
    if (display === "Error" || toNumber(display) === 0) return;
    setDisplay(display.startsWith("-") ? display.slice(1) : `-${display}`);
  };

  const operator = (next) => {
    if (display === "Error") {
      reset();
      return;
    }
    const current = toNumber(display);
    const base = op && !fresh ? apply(acc ?? 0, current, op) : current;
    setAcc(base);
    setOp(next);
    setFresh(true);
    setDisplay(toDisplay(base));
    setExpr(`${toDisplay(base)} ${OPS[next]}`);
  };

  const equals = () => {
    if (!op || display === "Error") return;
    const current = toNumber(display);
    const value = apply(acc ?? 0, current, op);
    setExpr(`${toDisplay(acc ?? 0)} ${OPS[op]} ${toDisplay(current)} =`);
    setDisplay(toDisplay(value));
    setAcc(null);
    setOp(null);
    setFresh(true);
  };

  const press = (k) => {
    if (/^\d$/.test(k)) return digit(k);
    switch (k) {
      case "comma":
        return comma();
      case "clear":
        return reset();
      case "back":
        return back();
      case "pct":
        return pct();
      case "sign":
        return sign();
      case "add":
      case "sub":
      case "mul":
      case "div":
        return operator(k);
      case "eq":
        return equals();
      default:
        return null;
    }
  };

  return (
    <div>
      <div className="rounded-2xl bg-card border border-border px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] text-muted-foreground truncate min-h-[16px]">
            {expr || "\u00A0"}
          </p>
          <button
            onClick={() => display !== "Error" && copy(display)}
            disabled={display === "Error"}
            aria-label="Copiar resultado"
            className="p-1.5 -mr-1.5 rounded-lg text-muted-foreground hover:text-primary transition-colors disabled:opacity-30 shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
        <p className="text-right text-[length:clamp(28px,9vw,36px)] font-bold tabular-nums text-figure leading-tight truncate">
          {display}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2 mt-2">
        {KEYS.flat().map((key) => (
          <button
            key={key.k}
            onClick={() => press(key.k)}
            className={`flex items-center justify-center min-h-[52px] rounded-xl text-[17px] font-semibold tabular-nums transition-colors active:scale-[0.97] ${
              KIND_CLASS[key.kind || "digit"]
            }`}
          >
            {key.k === "back" ? <Delete className="w-4 h-4" /> : key.label ?? key.k}
          </button>
        ))}
      </div>
    </div>
  );
}