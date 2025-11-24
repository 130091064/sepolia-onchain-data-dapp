import * as React from "react";

// 替换成你自己的 Subgraph Query URL
const SUBGRAPH_URL = import.meta.env.VITE_SUBGRAPH_URL as string;

type MessageEntity = {
  id: string;
  from: string;
  message: string;
  timestamp: string;
  txHash: string;
};

export const GraphMessages: React.FC = () => {
  const [items, setItems] = React.useState<MessageEntity[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const query = `
        {
          messageEntities(first: 10, orderBy: timestamp, orderDirection: desc) {
            id
            from
            message
            timestamp
            txHash
          }
        }
      `;
      const res = await fetch(SUBGRAPH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const json = await res.json();
      if (json.errors) {
        throw new Error(JSON.stringify(json.errors));
      }
      setItems(json.data.messageEntities);
    } catch (e: any) {
      console.error(e);
      setError(e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    load();
  }, []);

  return (
    <div style={{ marginTop: 12 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 4,
        }}
      >
        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>
          来自 The Graph 的日志列表
        </h4>
        <button
          onClick={load}
          style={{
            padding: "4px 10px",
            borderRadius: 999,
            border: "1px solid #064e3b",
            background: "#022c22",
            color: "#a7f3d0",
            fontSize: 11,
            cursor: "pointer",
          }}
        >
          刷新
        </button>
      </div>

      {loading && <div style={{ fontSize: 12, color: "#9ca3af" }}>加载中…</div>}
      {error && (
        <div style={{ fontSize: 12, color: "#fed7aa" }}>加载失败：{error}</div>
      )}

      {!loading && !error && items.length === 0 && (
        <div style={{ fontSize: 12, color: "#9ca3af" }}>
          暂无数据，请先在上面调用 writeMessage 写几条日志。
        </div>
      )}

      {items.map((item) => (
        <div
          key={item.id}
          style={{
            marginTop: 8,
            padding: 10,
            borderRadius: 12,
            border: "1px solid #064e3b",
            background: "#022c22",
            fontSize: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: 4,
            }}
          >
            <span
              style={{
                padding: "2px 8px",
                borderRadius: 999,
                background: "#064e3b",
                color: "#bbf7d0",
                fontSize: 11,
              }}
            >
              {item.message}
            </span>
            <span style={{ color: "#6ee7b7" }}>#{item.timestamp}</span>
          </div>
          <div style={{ color: "#9ca3af", wordBreak: "break-all" }}>
            from: {item.from}
          </div>
          <div style={{ marginTop: 4 }}>
            <a
              href={`https://sepolia.etherscan.io/tx/${item.txHash}`}
              target="_blank"
              rel="noreferrer"
              style={{ color: "#6ee7b7", textDecoration: "underline" }}
            >
              查看交易
            </a>
          </div>
        </div>
      ))}
    </div>
  );
};
