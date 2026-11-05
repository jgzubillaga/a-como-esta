import { useRef } from "react";
import { formatAmountTyping } from "./format";

// Controla un input de monto formateando el texto y reponiendo el cursor.
export function useAmountInput(setValue) {
  const ref = useRef(null);

  const onChange = (e) => {
    const { value, selectionStart } = e.target;
    const next = formatAmountTyping(value, selectionStart);
    setValue(next.value);
    requestAnimationFrame(() => {
      const el = ref.current;
      if (el && document.activeElement === el) {
        el.setSelectionRange(next.caret, next.caret);
      }
    });
  };

  return { ref, onChange };
}