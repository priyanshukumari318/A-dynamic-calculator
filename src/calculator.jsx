import React, { useEffect, useState, useRef } from "react";
import "./Calculator.css";

export default function Calculator() {
  const [expr, setExpr] = useState("");
  const [preview, setPreview] = useState("");
  const [history, setHistory] = useState([]);
  const containerRef = useRef(null);

  const isSafeExpression = (s) => /^[0-9+\-*/%.() \t]+$/.test(s);

  const evaluate = (s) => {
    if (!s || !isSafeExpression(s)) return null;
    try {
      if (s.length > 200) return null;
      // eslint-disable-next-line no-new-func
      const result = Function(`"use strict"; return (${s})`)();
      if (typeof result === "number" && Number.isFinite(result)) return result;
      return null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const val = evaluate(expr);
    setPreview(val === null ? "" : String(val));
  }, [expr]);

  const pushToHistory = (expression, value) => {
    const item = { expression, value, id: Date.now() };
    setHistory((h) => [item, ...h].slice(0, 30));
  };

  const handleButton = (value) => {
    if (value === "AC") {
      setExpr("");
      setPreview("");
      return;
    }
    if (value === "C") {
      setExpr((s) => s.slice(0, -1));
      return;
    }
    if (value === "=") {
      const val = evaluate(expr);
      if (val !== null) {
        pushToHistory(expr, val);
        setExpr(String(val));
        setPreview("");
      }
      return;
    }
    if (value === "±") {
      if (/^[0-9.]+$/.test(expr)) {
        if (expr.startsWith("-")) setExpr(expr.slice(1));
        else setExpr("-" + expr);
      } else {
        setExpr((s) => (s ? `(${s})*-1` : s));
      }
      return;
    }
    setExpr((s) => s + value);
  };

  useEffect(() => {
    const onKey = (e) => {
      const key = e.key;
      if ((key >= "0" && key <= "9") || key === ".") {
        setExpr((s) => s + key);
        return;
      }
      if (["+","-","*","/","%","(",")"].includes(key)) {
        setExpr((s) => s + key);
        return;
      }
      if (key === "Enter") {
        e.preventDefault();
        handleButton("=");
        return;
      }
      if (key === "Backspace") {
        setExpr((s) => s.slice(0, -1));
        return;
      }
      if (key === "Escape") {
        setExpr("");
        setPreview("");
        return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expr]);

  const buttons = [
    ["AC", "C", "%", "/"],
    ["7", "8", "9", "*"],
    ["4", "5", "6", "-"],
    ["1", "2", "3", "+"],
    ["±", "0", ".", "="],
  ];

  return (
    <div className="calc-container" ref={containerRef}>
      <div className="calc-box">
        <div className="calc-header">
          <h1>Dynamic Calculator</h1>
          <button className="clear-history" onClick={() => setHistory([])}>
            Clear history
          </button>
        </div>

        <div className="calc-display">
          <div className="calc-expression">{expr || "0"}</div>
          <div className="calc-preview">{preview || (expr ? "…" : "0")}</div>
        </div>

        <div className="calc-buttons">
          {buttons.flat().map((b) => (
            <button
              key={b}
              className={b === "=" ? "btn-equal" : "btn"}
              onClick={() => handleButton(b)}
            >
              {b}
            </button>
          ))}
        </div>

        <div className="calc-history">
          <h2>History</h2>
          <div className="history-list">
            {history.length === 0 ? (
              <div className="history-empty">
                No history yet. Press = to save a calculation.
              </div>
            ) : (
              history.map((h) => (
                <div key={h.id} className="history-item">
                  <div className="history-text">
                    <div className="history-expr">{h.expression}</div>
                    <div className="history-value">{h.value}</div>
                  </div>
                  <div className="history-actions">
                    <button onClick={() => setExpr(String(h.value))}>
                      Recall
                    </button>
                    <button
                      onClick={() =>
                        setHistory((cur) => cur.filter((x) => x.id !== h.id))
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="calc-tip">
          Tip: You can also use your keyboard (numbers, operators, Enter,
          Backspace).
        </div>
      </div>
    </div>
  );
}
