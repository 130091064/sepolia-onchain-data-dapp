import * as React from "react";
import {
  useConnection,
  useSendTransaction,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseEther, isAddress } from "viem";
import { encodeToHex, decodeFromHex } from "../utils/hex";
import { infuraProvider, alchemyProvider } from "../lib/providers";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as const;

export const DirectTransferPanel: React.FC = () => {
  const { address, isConnected, chainId } = useConnection();
  const [to, setTo] = React.useState<string>(""); // 留空时默认转给自己
  const [amount, setAmount] = React.useState("0.001");
  const [message, setMessage] = React.useState("Hello Sepolia");
  const [readResult, setReadResult] = React.useState<string>("");

  const {
    data: hash,
    isPending,
    error,
    sendTransaction,
  } = useSendTransaction();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!isConnected || !address) {
      alert("请先右上角连接钱包");
      return;
    }

    if (chainId !== 11155111) {
      alert("请切换 MetaMask 到 Sepolia 测试网");
      return;
    }

    // 1. 计算 target 地址：优先用输入的，没有就用自己的地址
    const target = (to && to.trim()) || address;

    // 2. 不允许 zero address
    if (target.toLowerCase() === ZERO_ADDRESS.toLowerCase()) {
      alert("当前环境不建议转给 Zero Address，请改为自己的地址或其他测试地址");
      return;
    }

    // 3. 校验地址格式
    if (!isAddress(target)) {
      alert("接收地址格式不正确，请检查是否为合法的 0x 开头地址");
      return;
    }

    // 4. 解析金额
    const valueStr = amount.trim() === "" ? "0" : amount.trim();
    let valueBigInt: bigint;
    try {
      valueBigInt = parseEther(valueStr);
    } catch {
      alert("转账金额格式不正确，例如：0.001");
      return;
    }

    // 5. data 字段（十六进制）
    const data = encodeToHex(message);

    try {
      await sendTransaction({
        to: target as `0x${string}`,
        value: valueBigInt,
        data: data as `0x${string}`,
      });
    } catch (err) {
      // 这里一般捕不到（错误会走到 hook 的 error），但保留以防万一
      console.error("sendTransaction 调用失败", err);
    }
  }

  async function handleReadTx() {
    if (!hash) return;
    setReadResult("读取中…");

    try {
      const [txInfura, txAlchemy] = await Promise.all([
        infuraProvider?.getTransaction(hash),
        alchemyProvider?.getTransaction(hash),
      ]);

      const lines: string[] = [];

      if (txInfura) {
        lines.push("【Infura】");
        lines.push(`to: ${txInfura.to}`);
        lines.push(`data(raw): ${txInfura.data?.toString()}`);
        if (txInfura.data) {
          lines.push(
            `data(decoded): ${decodeFromHex(txInfura.data.toString())}`
          );
        }
      }

      if (txAlchemy) {
        if (lines.length) lines.push("");
        lines.push("【Alchemy】");
        lines.push(`to: ${txAlchemy.to}`);
        lines.push(`data(raw): ${txAlchemy.data?.toString()}`);
        if (txAlchemy.data) {
          lines.push(
            `data(decoded): ${decodeFromHex(txAlchemy.data.toString())}`
          );
        }
      }

      if (!txInfura && !txAlchemy) {
        lines.push("Infura / Alchemy Provider 未配置或读取失败");
      }

      setReadResult(lines.join("\n"));
    } catch (err: any) {
      console.error(err);
      setReadResult("读取失败：" + (err?.message ?? String(err)));
    }
  }

  return (
    <section
      style={{
        borderRadius: 20,
        border: "1px solid #111827",
        background: "radial-gradient(circle at top left,#111827 0,#020617 55%)",
        padding: 20,
        boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
        display: "grid",
        gap: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
            方式一 · 直接转账上链
          </h3>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "#9ca3af" }}>
            使用交易 <code>data</code> 字段，写入你自定义的 16
            进制编码文本，再通过 Infura / Alchemy 读取并解码。
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ display: "grid", gap: 12, marginTop: 4 }}
      >
        <label style={{ fontSize: 13 }}>
          接收地址（留空默认转给自己）：
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder={address}
            style={{
              width: "100%",
              padding: "8px 10px",
              marginTop: 4,
              borderRadius: 12,
              border: "1px solid #1f2937",
              background: "#020617",
              color: "#e5e7eb",
              fontSize: 13,
              outline: "none",
            }}
          />
        </label>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
            gap: 12,
          }}
        >
          <label style={{ fontSize: 13 }}>
            转账金额（ETH）：
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.001"
              style={{
                width: "100%",
                padding: "8px 10px",
                marginTop: 4,
                borderRadius: 12,
                border: "1px solid #1f2937",
                background: "#020617",
                color: "#e5e7eb",
                fontSize: 13,
                outline: "none",
              }}
            />
          </label>

          <label style={{ fontSize: 13 }}>
            要上链的文本：
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px",
                marginTop: 4,
                borderRadius: 12,
                border: "1px solid #1f2937",
                background: "#020617",
                color: "#e5e7eb",
                fontSize: 13,
                outline: "none",
              }}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={isPending}
          style={{
            marginTop: 4,
            padding: "9px 16px",
            borderRadius: 999,
            border: "none",
            background:
              "linear-gradient(90deg,#3b82f6 0%,#22d3ee 50%,#22c55e 100%)",
            color: "#f9fafb",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            opacity: isPending ? 0.7 : 1,
          }}
        >
          {isPending ? "钱包确认中…" : "发送交易（直接转账方式）"}
        </button>
      </form>

      {hash && (
        <div style={{ fontSize: 12, marginTop: 4 }}>
          <div style={{ wordBreak: "break-all" }}>Tx Hash：{hash}</div>
          <a
            href={`https://sepolia.etherscan.io/tx/${hash}`}
            target="_blank"
            rel="noreferrer"
            style={{ color: "#38bdf8", textDecoration: "underline" }}
          >
            在 Sepolia Etherscan 查看交易
          </a>
        </div>
      )}

      {isConfirming && (
        <div style={{ fontSize: 12, color: "#eab308" }}>等待区块确认中…</div>
      )}
      {isConfirmed && (
        <div style={{ fontSize: 12, color: "#22c55e" }}>交易已确认 ✅</div>
      )}
      {error && (
        <div style={{ fontSize: 12, color: "#f97316" }}>
          发送失败：
          {(error as any).shortMessage ??
            (error as any).details ??
            (error as any).message}
        </div>
      )}

      {hash && (
        <>
          <button
            onClick={handleReadTx}
            style={{
              marginTop: 8,
              padding: "6px 12px",
              borderRadius: 999,
              border: "1px solid #1f2937",
              background: "#020617",
              color: "#e5e7eb",
              fontSize: 12,
              cursor: "pointer",
              width: "fit-content",
            }}
          >
            用 Infura / Alchemy 读取并解码这笔交易
          </button>

          {readResult && (
            <pre
              style={{
                marginTop: 6,
                padding: 10,
                borderRadius: 12,
                border: "1px solid #1f2937",
                background: "#020617",
                color: "#e5e7eb",
                fontSize: 12,
                whiteSpace: "pre-wrap",
                wordBreak: "break-all",
              }}
            >
              {readResult}
            </pre>
          )}
        </>
      )}
    </section>
  );
};
