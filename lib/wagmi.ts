// lib/wagmi.ts
import { createConfig } from 'wagmi';
import { baseSepolia } from 'wagmi/chains';
import { getDefaultWallets } from '@rainbow-me/rainbowkit';
import { createPublicClient, http } from 'viem';

// NOTE: Project ID and CORE_ADDRESS inserted as requested (plaintext in repo)
const PROJECT_ID = 'db2fa52a63be115cb4a12cb5cbfeac86';

const chains = [baseSepolia];

// Create a viem public client pointing to Base Sepolia RPC
const publicClient = createPublicClient({
  chain: baseSepolia,
  transport: http('https://sepolia.base.org'),
});

const { connectors } = getDefaultWallets({
  appName: 'Praem Protocol',
  projectId: PROJECT_ID,
  chains,
});

export const wagmiConfig = createConfig({
  autoConnect: true,
  connectors,
  publicClient,
});

export { chains, publicClient };

// 你的合约地址（已替换）
export const CORE_ADDRESS = '0x80a4A65e0cd7ddcD9E6ad257F0bF7D7CcE66881e';
export const UNISWAP_ROUTER = '0x4752ba5DBc23f44D87826276BF6Fd6b1C372aD24';
