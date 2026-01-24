type Props = {
  matrix: Array<Array<number | "">>;
  highlight?: { row: number; col: number; size: number };
};

export default function MatrixGrid({ matrix, highlight }: Props) {
  const cols = matrix[0]?.length ?? 0;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, 44px)`,
        gap: 6,
        padding: 8,
        borderRadius: 12,
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.10)",
      }}
    >
      {matrix.map((row, i) =>
        row.map((value, j) => {
          const isHighlighted =
            highlight &&
            i >= highlight.row &&
            i < highlight.row + highlight.size &&
            j >= highlight.col &&
            j < highlight.col + highlight.size;

          return (
            <div
              key={`${i}-${j}`}
              style={{
                width: 44,
                height: 44,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 10,
                fontVariantNumeric: "tabular-nums",
                color: "rgba(255,255,255,0.92)",
                border: isHighlighted
                  ? "1px solid rgba(120, 200, 255, 0.60)"
                  : "1px solid rgba(255,255,255,0.14)",
                background: isHighlighted
                  ? "rgba(120, 200, 255, 0.12)"
                  : "rgba(0,0,0,0.25)",
                boxShadow: isHighlighted
                  ? "0 0 0 2px rgba(120,200,255,0.12), 0 0 18px rgba(120,200,255,0.10)"
                  : "none",
                transition: "all 120ms ease",
              }}
            >
              {value === "" ? "" : value}
            </div>
          );
        })
      )}
    </div>
  );
}
