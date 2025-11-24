import { ethers } from 'ethers'

const infuraUrl = import.meta.env.VITE_INFURA_SEPOLIA_URL as string
const alchemyUrl = import.meta.env.VITE_ALCHEMY_SEPOLIA_URL as string

if (!infuraUrl) {
  console.warn('VITE_INFURA_SEPOLIA_URL 未配置')
}
if (!alchemyUrl) {
  console.warn('VITE_ALCHEMY_SEPOLIA_URL 未配置')
}

export const infuraProvider = infuraUrl
  ? new ethers.JsonRpcProvider(infuraUrl)
  : undefined

export const alchemyProvider = alchemyUrl
  ? new ethers.JsonRpcProvider(alchemyUrl)
  : undefined
