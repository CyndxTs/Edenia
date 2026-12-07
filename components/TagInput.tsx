"use client";
import { useState } from "react";
// Lista separada por comas que conserva lo que escribes mientras tecleas.
export default function TagInput({ value, onChange, placeholder, label, className = "" }:
  { value: string[]; onChange: (v: string[]) => void; placeholder?: string; label: string; className?: string }) {
  const [text, setText] = useState(value.join(", "));
  return (
    <input className={className} aria-label={label} placeholder={placeholder} value={text}
      onChange={(e) => { setText(e.target.value); onChange(e.target.value.split(",").map((x) => x.trim()).filter(Boolean)); }}
      onBlur={() => setText(value.join(", "))} />
  );
}
