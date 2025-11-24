// src/components/WalletButton.tsx
import * as React from "react";
import { useConnection, useConnect, useConnectors, useDisconnect } from "wagmi";

function shortAddress(addr?: `0x${string}`) {
  if (!addr) return "";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export const WalletButton: React.FC = () => {
  const { address, isConnected } = useConnection();
  const { connect, isPending, error } = useConnect();
  const connectors = useConnectors();
  const { disconnect } = useDisconnect();

  const [open, setOpen] = React.useState(false);

  const handleConnect = () => {
    const connector = connectors[0];
    if (!connector) {
      alert("没有检测到浏览器钱包，请先安装 MetaMask");
      return;
    }
    connect({ connector });
  };

  const handleDisconnect = () => {
    disconnect();
    setOpen(false);
  };

  const handleCopy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenExplorer = () => {
    if (!address) return;
    window.open(`https://sepolia.etherscan.io/address/${address}`, "_blank");
  };

  // ------------ 未连接状态按钮 ------------
  if (!isConnected) {
    return (
      <button
        onClick={handleConnect}
        disabled={isPending}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 16px",
          borderRadius: 999,
          border: "1px solid #1f2937",
          background: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
          color: "#f9fafb",
          fontSize: 13,
          fontWeight: 500,
          cursor: "pointer",
          boxShadow: "0 8px 24px rgba(15,23,42,0.55)",
          opacity: isPending ? 0.7 : 1,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "999px",
            backgroundColor: "#22c55e",
          }}
        />
        <span>{isPending ? "连接中…" : "连接钱包"}</span>
      </button>
    );
  }

  // ------------ 已连接状态 + 下拉菜单 ------------
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      {/* 顶部 pill */}
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "6px 14px",
          borderRadius: 999,
          border: "1px solid #1f2937",
          backgroundColor: "#020617",
          color: "#e5e7eb",
          fontSize: 13,
          cursor: "pointer",
          minWidth: 165,
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "999px",
              backgroundColor: "#22c55e",
              boxShadow: "0 0 0 3px rgba(34,197,94,0.35)",
            }}
          />
          <span style={{ fontVariantNumeric: "tabular-nums" }}>
            {shortAddress(address)}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span
            style={{
              fontSize: 11,
              padding: "2px 8px",
              borderRadius: 999,
              backgroundColor: "#111827",
              color: "#9ca3af",
            }}
          >
            Sepolia
          </span>
          <span
            style={{
              fontSize: 10,
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 120ms ease-out",
            }}
          >
            ▾
          </span>
        </div>
      </button>

      {/* 下拉卡片 */}
      {open && (
        <div
          style={{
            position: "absolute",
            right: 0,
            marginTop: 8,
            width: 280,
            borderRadius: 16,
            border: "1px solid #111827",
            backgroundColor: "#020617",
            boxShadow: "0 18px 40px rgba(0,0,0,0.75)",
            padding: 12,
            zIndex: 30,
          }}
        >
          {/* 地址展示 */}
          <div
            style={{
              padding: "4px 8px 8px",
              borderBottom: "1px solid #1f2937",
              marginBottom: 6,
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: "#6b7280",
                marginBottom: 2,
              }}
            >
              当前地址
            </div>
            <div
              style={{
                fontSize: 12,
                color: "#e5e7eb",
                wordBreak: "break-all",
                fontFamily:
                  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              }}
            >
              {address}
            </div>
          </div>

          {/* 操作列表 */}
          <div
            style={{
              display: "grid",
              gap: 4,
              fontSize: 13,
            }}
          >
            <button
              onClick={handleCopy}
              style={{
                width: "100%",
                padding: "6px 8px",
                borderRadius: 10,
                border: "none",
                backgroundColor: "transparent",
                color: "#e5e7eb",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <span style={{ marginRight: 6 }}>📋</span>
              <span>复制地址</span>
            </button>

            <button
              onClick={handleOpenExplorer}
              style={{
                width: "100%",
                padding: "6px 8px",
                borderRadius: 10,
                border: "none",
                backgroundColor: "transparent",
                color: "#e5e7eb",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <span style={{ marginRight: 6 }}>🔍</span>
              <span>在 Etherscan 打开</span>
            </button>

            <div
              style={{
                height: 1,
                margin: "6px 0 2px",
                background:
                  "linear-gradient(to right, transparent, #1f2937, transparent)",
              }}
            />

            <button
              onClick={handleDisconnect}
              style={{
                width: "100%",
                padding: "6px 8px",
                borderRadius: 10,
                border: "none",
                backgroundColor: "transparent",
                color: "#f97373",
                textAlign: "left",
                cursor: "pointer",
                fontWeight: 500,
              }}
            >
              <span style={{ marginRight: 6 }}>⛔</span>
              <span>断开连接</span>
            </button>
          </div>

          {/* 错误提示（一般不会触发，但保留更安全） */}
          {error && (
            <div
              style={{
                marginTop: 6,
                fontSize: 11,
                color: "#f97316",
              }}
            >
              {(error as any).shortMessage ?? error.message}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
