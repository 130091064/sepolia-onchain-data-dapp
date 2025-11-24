import { http, createConfig } from "wagmi";
import { sepolia } from "wagmi/chains";
import { injected } from "wagmi/connectors";

export const wagmiConfig = createConfig({
  chains: [sepolia],
  // 可选：如果以后要 WalletConnect / Safe 再加
  connectors: [
    injected(), // 通用浏览器钱包（包括 MetaMask）
  ],
  transports: {
    [sepolia.id]: http(import.meta.env.VITE_INFURA_SEPOLIA_URL), // 用默认 RPC（浏览器钱包自己会用当前网络）
  },
});

// 如果你想在全局 typing 里自动推断链 ID，可以再加一段：
declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
