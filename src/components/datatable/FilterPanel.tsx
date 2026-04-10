const inputStyle = {
  border: "1px solid #27272a",
  borderRadius: 8,
  padding: "7px 12px",
  fontSize: 13,
  color: "#d4d4d8",
  background: "#18181b",
  outline: "none",
  fontFamily: "'DM Sans', sans-serif",
  minWidth: 140,
};

function FilterPanel({ filters, values, onChange, onReset }) {
  return (
    <div style={{
      background: "#0d0d0f",
      border: "1px solid #1f1f23",
      borderRadius: 12,
      padding: "14px 18px",
      display: "flex",
      flexWrap: "wrap",
      gap: 12,
      alignItems: "flex-end",
    }}>
      {filters.map(f => (
        <div key={f.key} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label style={{
            fontSize: 11, fontWeight: 600, color: "#52525b",
            textTransform: "uppercase", letterSpacing: 0.5,
          }}>
            {f.label}
          </label>
          {f.type === "select" ? (
            <select
              value={values[f.key] || ""}
              onChange={e => onChange(f.key, e.target.value)}
              style={inputStyle}
            >
              <option value="">All</option>
              {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : f.type === "date" ? (
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <input type="date"
                value={values[`${f.key}_from`] || ""}
                onChange={e => onChange(`${f.key}_from`, e.target.value)}
                style={{ ...inputStyle, colorScheme: "dark" }} />
              <span style={{ color: "#52525b", fontSize: 12 }}>–</span>
              <input type="date"
                value={values[`${f.key}_to`] || ""}
                onChange={e => onChange(`${f.key}_to`, e.target.value)}
                style={{ ...inputStyle, colorScheme: "dark" }} />
            </div>
          ) : (
            <input
              type="text"
              placeholder={`Search ${f.label}...`}
              value={values[f.key] || ""}
              onChange={e => onChange(f.key, e.target.value)}
              style={inputStyle}
            />
          )}
        </div>
      ))}
      <button onClick={onReset} style={{
        border: "1px solid #27272a",
        background: "#18181b",
        borderRadius: 8,
        padding: "7px 14px",
        fontSize: 12,
        color: "#a1a1aa",
        cursor: "pointer",
        fontFamily: "'DM Sans', sans-serif",
        fontWeight: 500,
        alignSelf: "flex-end",
        transition: "all .12s",
      }}
        onMouseEnter={e => { e.currentTarget.style.background = "#27272a"; e.currentTarget.style.color = "#e4e4e7"; }}
        onMouseLeave={e => { e.currentTarget.style.background = "#18181b"; e.currentTarget.style.color = "#a1a1aa"; }}
      >
        Reset
      </button>
    </div>
  );
}

export default FilterPanel;
