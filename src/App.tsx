import React from "react";
import { WalletButton } from "./components/WalletButton";
import { DirectTransferPanel } from "./components/DirectTransferPanel";
import { ContractLogPanel } from "./components/ContractLogPanel";

function App() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#020617", // 整体背景
        color: "#e5e7eb",
      }}
    >
      {/* 顶部导航 */}
      <header
        style={{
          borderBottom: "1px solid #111827",
          background:
            "radial-gradient(circle at top left, #1f2937 0, #020617 42%)",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "16px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontSize: 20, fontWeight: 700 }}>
              Sepolia 数据上链作业
            </div>
            <div style={{ fontSize: 12, color: "#9ca3af" }}>
              方式一：直接转账写 data ｜ 方式二：合约日志 + The Graph
            </div>
          </div>
          <WalletButton />
        </div>
      </header>

      {/* 主体区域：最大宽度 1200，居中，两块卡片 */}
      <main
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 1200,
          margin: "0 auto",
          padding: "24px 20px 40px",
          display: "grid",
          gap: 24,
        }}
      >
        <DirectTransferPanel />
        <ContractLogPanel />
      </main>
    </div>
  );
}

export default App;
