import { useState, useMemo } from "react";
import Icons from "./Icons";
import FilterPanel from "./FilterPanel";
import Input from "../Input";

type Column = {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: any) => React.ReactNode;
};

type Filter = {
  key: string;
  label: string;
  type: "text" | "select" | "date";
  options?: string[];
};

function ScanScore({ score }: { score: number }) {
  const pct = typeof score === "number" ? score : 0;
  const color = pct >= 80 ? "#4ade80" : pct >= 60 ? "#fbbf24" : "#f87171";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height: 4, background: "#27272a", borderRadius: 99, overflow: "hidden", minWidth: 60 }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 99, transition: "width .3s" }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, color, minWidth: 30 }}>{pct}%</span>
    </div>
  );
}

export { ScanScore };

function DotsMenu({ row, onAction, actions = [] }: { row: any; onAction?: (action: string, row: any) => void; actions?: string[] }) {
  const [open, setOpen] = useState(false);
  if (!actions.length) return null;
  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
        style={{
          border: "1px solid #27272a", background: "#18181b", cursor: "pointer",
          padding: "4px 7px", borderRadius: 7,
          display: "flex", alignItems: "center",
          transition: "border-color .12s",
        }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = "#3f3f46")}
        onMouseLeave={e => (e.currentTarget.style.borderColor = "#27272a")}
      >
        <Icons.Dots />
      </button>
      {open && (
        <>
          <div onClick={(e) => { e.stopPropagation(); setOpen(false); }}
            style={{ position: "fixed", inset: 0, zIndex: 10 }} />
          <div onClick={(e) => e.stopPropagation()} style={{
            position: "absolute", right: 0, top: "calc(100% + 6px)",
            background: "#18181b", borderRadius: 12, zIndex: 20,
            boxShadow: "0 8px 32px rgba(0,0,0,.5)", minWidth: 170,
            border: "1px solid #27272a", overflow: "hidden",
          }}>
            {actions.map(a => (
              <button key={a} onClick={(e) => { e.stopPropagation(); onAction?.(a, row); setOpen(false); }}
                style={{
                  display: "block", width: "100%", padding: "9px 14px",
                  textAlign: "left", background: "transparent", border: "none",
                  fontSize: 13,
                  color: a === "Delete" || a === "Cancel Order" || a === "Flag as Lost" ? "#f87171" : "#e4e4e7",
                  cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "#27272a")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              >{a}</button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function DataTable({
  title,
  subtitle,
  columns = [],
  data = [],
  filters = [],
  rowActions = [],
  itemsPerPageOpts = [10, 25, 50],
  onRowAction,
  onRowClick,
}: {
  title?: string;
  subtitle?: string;
  columns?: Column[];
  data?: any[];
  filters?: Filter[];
  rowActions?: string[] | ((row: any) => string[]);
  itemsPerPageOpts?: number[];
  onRowAction?: (action: string, row: any) => void;
  onRowClick?: (row: any) => void;
}) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(itemsPerPageOpts[0]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterVals, setFilterVals] = useState<Record<string, string>>({});
  const [perPageOpen, setPerPageOpen] = useState(false);

  const handleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const handleFilterChange = (key: string, val: string) => {
    setFilterVals(v => ({ ...v, [key]: val }));
    setPage(1);
  };

  const filteredData = useMemo(() => {
    let d = [...(data || [])];
    if (search.trim()) {
      const q = search.toLowerCase();
      d = d.filter(row => Object.values(row).some(v => String(v).toLowerCase().includes(q)));
    }
    filters.forEach(f => {
      if (f.type === "date") {
        const from = filterVals[`${f.key}_from`];
        const to   = filterVals[`${f.key}_to`];
        if (from) d = d.filter(row => new Date(row[f.key]) >= new Date(from));
        if (to)   d = d.filter(row => new Date(row[f.key]) <= new Date(to));
      } else if (filterVals[f.key]) {
        const q = filterVals[f.key].toLowerCase();
        d = d.filter(row => String(row[f.key] || "").toLowerCase().includes(q));
      }
    });
    if (sortKey) {
      d.sort((a, b) => {
        const cmp = String(a[sortKey]).localeCompare(String(b[sortKey]), undefined, { numeric: true });
        return sortDir === "asc" ? cmp : -cmp;
      });
    }
    return d;
  }, [data, search, sortKey, sortDir, filterVals, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / perPage));
  const pageData = filteredData.slice((page - 1) * perPage, page * perPage);

  const pageNums = () => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const nums: Array<number | string> = [1];
    if (page > 3) nums.push("...");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) nums.push(i);
    if (page < totalPages - 2) nums.push("...");
    nums.push(totalPages);
    return nums;
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        .dt-row:hover { background: #1c1c1f !important; }
        .dt-row { transition: background .12s; }
        .dt-th-btn { background: none; border: none; cursor: pointer; display: flex; align-items: center; gap: 5px; font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 600; color: #71717a; padding: 0; white-space: nowrap; text-transform: uppercase; letter-spacing: 0.04em; }
        .dt-th-btn:hover { color: #e4e4e7; }
        .dt-page-btn { border: none; background: transparent; border-radius: 8px; width: 34px; height: 34px; font-size: 13px; font-weight: 500; cursor: pointer; font-family: 'DM Sans', sans-serif; color: #a1a1aa; display: flex; align-items: center; justify-content: center; transition: background .12s; }
        .dt-page-btn:hover:not(:disabled) { background: #27272a; color: #e4e4e7; }
        .dt-page-btn:disabled { opacity: 0.3; cursor: default; }
        .dt-icon-btn { border: 1px solid #27272a; background: #18181b; border-radius: 10px; padding: 8px 12px; cursor: pointer; display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 500; color: #a1a1aa; font-family: 'DM Sans', sans-serif; transition: all .12s; }
        .dt-icon-btn:hover { background: #27272a; color: #e4e4e7; border-color: #3f3f46; }
      `}</style>

      <div style={{
        fontFamily: "'DM Sans', sans-serif",
        background: "#111113",
        borderRadius: 20,
        overflow: "hidden",
        border: "1px solid #1f1f23",
        boxShadow: "0 4px 24px rgba(0,0,0,.4)",
        display: "flex",
        flexDirection: "column",
      }}>
        <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid #1f1f23" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#f4f4f5" }}>{title}</h2>
              {subtitle && <p style={{ margin: "3px 0 0", fontSize: 13, color: "#52525b" }}>{subtitle}</p>}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 8,
                border: "1px solid #27272a", borderRadius: 10,
                padding: "8px 14px", background: "#18181b", minWidth: 220,
              }}>
                <Icons.Search />
                <Input
                  value={search}
                  onChange={(value: string) => setSearch(value)}
                  resetPage={() => setPage(1)}
                  placeholder="Search..."
                  aria-label="Search table"
                />
                {search && (
                  <button onClick={() => setSearch("")}
                    style={{ border: "none", background: "none", cursor: "pointer", padding: 0, display: "flex" }}>
                    <Icons.X />
                  </button>
                )}
              </div>

              {filters.length > 0 && (
                <button className="dt-icon-btn" onClick={() => setFilterOpen(o => !o)}
                  style={{
                    border: `1px solid ${filterOpen ? "#4ade8040" : "#27272a"}`,
                    color: filterOpen ? "#4ade80" : "#a1a1aa",
                  }}>
                  <Icons.Filter />
                  Filters
                  {Object.values(filterVals).some(Boolean) && (
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#4ade80" }} />
                  )}
                </button>
              )}

              <button className="dt-icon-btn">
                <Icons.Export />
                Export
              </button>
            </div>
          </div>

          {filterOpen && filters.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <FilterPanel
                filters={filters}
                values={filterVals}
                onChange={handleFilterChange}
                onReset={() => { setFilterVals({}); setPage(1); }}
              />
            </div>
          )}
        </div>

        <div style={{ flex: 1, minHeight: 0, overflowX: "auto", overflowY: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "auto" }}>
            <thead>
              <tr style={{ background: "#0d0d0f", borderBottom: "1px solid #1f1f23" }}>
                {columns.map(col => (
                  <th key={col.key} style={{ padding: "11px 20px", textAlign: "left" }}>
                    {col.sortable !== false ? (
                      <button className="dt-th-btn" onClick={() => handleSort(col.key)}>
                        {col.label}
                        {sortKey === col.key
                          ? (sortDir === "asc" ? <Icons.SortAsc /> : <Icons.SortDesc />)
                          : <Icons.Sort />}
                      </button>
                    ) : (
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#71717a", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                        {col.label}
                      </span>
                    )}
                  </th>
                ))}
                <th style={{ padding: "11px 16px 11px 8px", width: 48 }} />
              </tr>
            </thead>
            <tbody>
              {pageData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1}
                    style={{ padding: "52px 24px", textAlign: "center", color: "#52525b", fontSize: 14 }}>
                    No records found.
                  </td>
                </tr>
              ) : pageData.map((row, i) => (
                <tr key={row.id ?? i} className="dt-row"
                  style={{ borderBottom: "1px solid #1a1a1e", cursor: onRowClick ? "pointer" : "default" }}
                  onClick={() => onRowClick?.(row)}>
                  {columns.map(col => (
                    <td key={col.key} style={{ padding: "13px 20px", fontSize: 13, color: "#a1a1aa", verticalAlign: "middle" }}>
                      {col.render ? col.render(row[col.key], row) : (
                        <span style={{ color: "#d4d4d8" }}>{row[col.key] ?? "—"}</span>
                      )}
                    </td>
                  ))}
                  <td style={{ padding: "13px 16px 13px 8px", textAlign: "right" }}>
                    <DotsMenu
                      row={row}
                      actions={typeof rowActions === "function" ? rowActions(row) : rowActions}
                      onAction={onRowAction}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 24px", borderTop: "1px solid #1f1f23",
          flexWrap: "wrap", gap: 12, background: "#0d0d0f",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, position: "relative" }}>
            <span style={{ fontSize: 13, color: "#52525b" }}>Rows</span>
            <button onClick={() => setPerPageOpen(o => !o)} style={{
              border: "1px solid #27272a", borderRadius: 8, background: "#18181b",
              padding: "5px 10px", fontSize: 13, fontWeight: 500, color: "#a1a1aa",
              cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
              display: "flex", alignItems: "center", gap: 5,
            }}>
              {perPage} <Icons.ChevronDown />
            </button>
            {perPageOpen && (
              <>
                <div onClick={() => setPerPageOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 10 }} />
                <div style={{
                  position: "absolute", bottom: "calc(100% + 4px)", left: 60,
                  background: "#18181b", border: "1px solid #27272a", borderRadius: 10,
                  boxShadow: "0 4px 20px rgba(0,0,0,.4)", zIndex: 20, overflow: "hidden",
                }}>
                  {itemsPerPageOpts.map(n => (
                    <button key={n} onClick={() => { setPerPage(n); setPage(1); setPerPageOpen(false); }} style={{
                      display: "block", width: "100%", padding: "8px 20px",
                      background: n === perPage ? "#1f2e1f" : "transparent",
                      color: n === perPage ? "#4ade80" : "#a1a1aa",
                      border: "none", fontSize: 13, cursor: "pointer",
                      fontFamily: "'DM Sans', sans-serif", fontWeight: n === perPage ? 600 : 400,
                      textAlign: "left",
                    }}>
                      {n}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <span style={{ fontSize: 13, color: "#52525b" }}>
            {filteredData.length === 0 ? "0 records" :
              `${(page - 1) * perPage + 1}–${Math.min(page * perPage, filteredData.length)} of ${filteredData.length}`}
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            <button className="dt-page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}
              style={{ width: "auto", padding: "0 10px", gap: 4 }}>
              <Icons.ChevronLeft />
              <span style={{ fontSize: 13 }}>Prev</span>
            </button>

            {pageNums().map((n, i) => n === "..." ? (
              <span key={`e-${i}`} style={{ width: 34, textAlign: "center", fontSize: 13, color: "#52525b" }}>…</span>
            ) : (
              <button key={n} className="dt-page-btn" onClick={() => setPage(n as number)}
                style={{
                  background: page === n ? "#4ade801a" : "transparent",
                  color: page === n ? "#4ade80" : "#71717a",
                  fontWeight: page === n ? 700 : 400,
                  border: page === n ? "1px solid #4ade8030" : "1px solid transparent",
                }}>
                {n}
              </button>
            ))}

            <button className="dt-page-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}
              style={{ width: "auto", padding: "0 10px", gap: 4 }}>
              <span style={{ fontSize: 13 }}>Next</span>
              <Icons.ChevronRight />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
