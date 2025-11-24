import * as React from 'react'
import {
  useConnection,
  useWriteContract,
  useWaitForTransactionReceipt,
} from 'wagmi'
import { messageLoggerAbi } from '../abi/MessageLogger'
import { GraphMessages } from './GraphMessages'

// 替换为你自己的合约地址
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`

export const ContractLogPanel: React.FC = () => {
  const { address, isConnected, chainId } = useConnection()
  const [msg, setMsg] = React.useState('Hello from MessageLogger')

  const {
    data: hash,
    isPending,
    error,
    writeContract,
  } = useWriteContract()

  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
  } = useWaitForTransactionReceipt({ hash })

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!isConnected || !address) {
      alert('请先右上角连接钱包')
      return
    }
    if (chainId !== 11155111) {
      alert('请切换到 Sepolia 测试网')
      return
    }

    writeContract({
      address: CONTRACT_ADDRESS,
      abi: messageLoggerAbi,
      functionName: 'writeMessage',
      args: [msg],
    })
  }

  return (
    <section
      style={{
        borderRadius: 20,
        border: '1px solid #111827',
        background:
          'radial-gradient(circle at top left,#022c22 0,#020617 55%)',
        padding: 20,
        boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
        display: 'grid',
        gap: 16,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
            方式二 · 合约日志上链 + The Graph 读取
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: '#a7f3d0' }}>
            调用合约 <code>writeMessage</code> 触发 event，The Graph
            自动索引日志并通过 GraphQL 提供查询。
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ display: 'grid', gap: 12, marginTop: 4 }}
      >
        <label style={{ fontSize: 13 }}>
          要写入日志的 message：
          <input
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              marginTop: 4,
              borderRadius: 12,
              border: '1px solid #064e3b',
              background: '#022c22',
              color: '#ecfdf5',
              fontSize: 13,
              outline: 'none',
            }}
          />
        </label>

        <button
          type="submit"
          disabled={isPending}
          style={{
            marginTop: 4,
            padding: '9px 16px',
            borderRadius: 999,
            border: 'none',
            background:
              'linear-gradient(90deg,#22c55e 0%,#16a34a 50%,#0ea5e9 100%)',
            color: '#f9fafb',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            opacity: isPending ? 0.7 : 1,
          }}
        >
          {isPending ? '钱包确认中…' : '调用 writeMessage() 写日志'}
        </button>
      </form>

      {hash && (
        <div style={{ fontSize: 12, marginTop: 4 }}>
          <div style={{ wordBreak: 'break-all' }}>Tx Hash：{hash}</div>
          <a
            href={`https://sepolia.etherscan.io/tx/${hash}`}
            target="_blank"
            rel="noreferrer"
            style={{ color: '#6ee7b7', textDecoration: 'underline' }}
          >
            在 Etherscan 查看 event 日志
          </a>
        </div>
      )}

      {isConfirming && (
        <div style={{ fontSize: 12, color: '#facc15' }}>等待区块确认中…</div>
      )}
      {isConfirmed && (
        <div style={{ fontSize: 12, color: '#bbf7d0' }}>交易已确认 ✅</div>
      )}
      {error && (
        <div style={{ fontSize: 12, color: '#fed7aa' }}>
          发送失败：{(error as any).shortMessage ?? error.message}
        </div>
      )}

      <GraphMessages />
    </section>
  )
}
