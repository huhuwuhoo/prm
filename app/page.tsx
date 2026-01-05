// app/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { useAccount, useContractRead, useContractWrite } from 'wagmi';
import { CORE_ADDRESS, publicClient } from '../lib/wagmi';
import WalletConnect from '../components/WalletConnect';
import { ConnectButton } from '@rainbow-me/rainbowkit';

// 核心合约 ABI（只列关键函数，实际可从 Remix 复制完整 ABI）
const CORE_ABI = [
  'function uniswapRouter() view returns (address)',
  'function allSubTokens(uint256) view returns (address)',
  'function allSubTokensLength() view returns (uint256)',
  'function launchToken(string name, string symbol) external',
  'function addInitialLiquidityAndBurnLP() external payable',
  'function initialLiquidityAdded() view returns (bool)',
  'function manualBuyback(uint256 minAmountOut) external',
  'function balanceOf(address) view returns (uint256)',
  'function totalSupply() view returns (uint256)',
  'event OrgLaunched(address indexed token, address indexed creator)',
];

// 子代币 ABI（关键函数）
const TOKEN_ABI = [
  'function buy() external payable',
  'function sell(uint256 amount) external',
  'function getCurrentPrice() view returns (uint256)',
  'function getProgress() view returns (uint256)',
  'function isGraduated() view returns (bool)',
  'function totalMinted() view returns (uint256)',
  'function MINTED_AT_GRADUATION() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function name() view returns (string)',
  'function symbol() view returns (string)',
];

export default function Home() {
  const { address, isConnected } = useAccount();
  const [tokens, setTokens] = useState<any[]>([]);
  const [newName, setNewName] = useState('');
  const [newSymbol, setNewSymbol] = useState('');
  const [lpEth, setLpEth] = useState('');

  // 读取子代币数量（watch=true 会在链上发生变化时更新）
  const { data: tokenCount } = useContractRead({
    address: CORE_ADDRESS,
    abi: CORE_ABI,
    functionName: 'allSubTokensLength',
    watch: true,
  });

  // 发射代币
  const { write: launchWrite, isLoading: isLaunching } = useContractWrite({
    address: CORE_ADDRESS,
    abi: CORE_ABI,
    functionName: 'launchToken',
  });

  // 添加初始 LP（payable）
  const { write: addLPWrite, isLoading: isAddingLP } = useContractWrite({
    address: CORE_ADDRESS,
    abi: CORE_ABI,
    functionName: 'addInitialLiquidityAndBurnLP',
  });

  // 加载所有子代币详情（使用 publicClient.readContract，避免手工构造 calldata）
  useEffect(() => {
    if (!tokenCount) {
      setTokens([]);
      return;
    }

    let mounted = true;
    const loadTokens = async () => {
      try {
        const list: any[] = [];
        const n = Number(tokenCount ?? 0);
        for (let i = 0; i < n; i++) {
          // 读取子代币地址
          const addr = (await publicClient.readContract({
            address: CORE_ADDRESS,
            abi: CORE_ABI,
            functionName: 'allSubTokens',
            args: [BigInt(i)],
          })) as `0x${string}`;

          if (!addr) continue;

          // 通过 publicClient 读取子代币信息
          const [name, symbol, priceBn, progressBn, graduated] = await Promise.all([
            publicClient.readContract({ address: addr, abi: TOKEN_ABI, functionName: 'name' }),
            publicClient.readContract({ address: addr, abi: TOKEN_ABI, functionName: 'symbol' }),
            publicClient.readContract({ address: addr, abi: TOKEN_ABI, functionName: 'getCurrentPrice' }),
            publicClient.readContract({ address: addr, abi: TOKEN_ABI, functionName: 'getProgress' }),
            publicClient.readContract({ address: addr, abi: TOKEN_ABI, functionName: 'isGraduated' }),
          ]);

          const price = typeof priceBn === 'bigint' ? ethers.formatEther(priceBn) : String(priceBn);
          const progress = Number(progressBn ?? 0);

          list.push({
            address: addr,
            name: String(name ?? ''),
            symbol: String(symbol ?? ''),
            price,
            progress,
            graduated: Boolean(graduated),
          });
        }

        if (mounted) setTokens(list);
      } catch (err) {
        console.error('loadTokens error', err);
      }
    };

    loadTokens();
    return () => {
      mounted = false;
    };
  }, [tokenCount]);

  const launch = async () => {
    if (!newName || !newSymbol) {
      alert('请填写名称和符号');
      return;
    }
    try {
      launchWrite({ args: [newName, newSymbol] });
    } catch (err) {
      console.error(err);
    }
  };

  const addLP = async () => {
    if (!lpEth) {
      alert('请输入 ETH 数量');
      return;
    }
    try {
      const value = ethers.parseEther(lpEth);
      addLPWrite({ args: [], value });
    } catch (err) {
      console.error(err);
    }
  };

  const anyPending = isLaunching || isAddingLP;

  return (
    <WalletConnect>
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold">Praem Protocol 测试面板</h1>
            <ConnectButton />
          </div>

          {!isConnected ? (
            <div className="text-center py-20">
              <p className="text-2xl">请先连接钱包（Base Sepolia）</p>
            </div>
          ) : (
            <>
              {/* 初始 LP */}
              <div className="bg-gray-800 rounded-lg p-6 mb-8">
                <h2 className="text-2xl mb-4">添加 PRM 初始流动性（一次性）</h2>
                <input
                  type="text"
                  placeholder="ETH 数量（如 0.1）"
                  value={lpEth}
                  onChange={(e) => setLpEth(e.target.value)}
                  className="bg-gray-700 px-4 py-2 rounded mr-4"
                />
                <button onClick={addLP} disabled={anyPending} className="bg-blue-600 px-6 py-2 rounded">
                  {anyPending ? '处理中...' : '添加并烧毁 LP'}
                </button>
              </div>

              {/* 发射代币 */}
              <div className="bg-gray-800 rounded-lg p-6 mb-8">
                <h2 className="text-2xl mb-4">发射新代币</h2>
                <input
                  placeholder="名称"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="bg-gray-700 px-4 py-2 rounded mr-4"
                />
                <input
                  placeholder="符号"
                  value={newSymbol}
                  onChange={(e) => setNewSymbol(e.target.value)}
                  className="bg-gray-700 px-4 py-2 rounded mr-4"
                />
                <button onClick={launch} disabled={anyPending} className="bg-green-600 px-6 py-2 rounded">
                  发射
                </button>
              </div>

              {/* 代币列表 */}
              <div className="bg-gray-800 rounded-lg p-6">
                <h2 className="text-2xl mb-4">已发射代币 ({tokens.length})</h2>
                <div className="grid gap-4">
                  {tokens.map((t) => (
                    <div key={t.address} className="bg-gray-700 rounded p-4 flex justify-between items-center">
                      <div>
                        <div className="font-bold">
                          {t.name} ({t.symbol})
                        </div>
                        <div className="text-sm">地址: {t.address.slice(0, 6)}...{t.address.slice(-4)}</div>
                        <div className="text-sm">价格: {t.price} ETH</div>
                        <div className="text-sm">进度: {t.progress}% {t.graduated ? '(已毕业)' : ''}</div>
                      </div>
                      <a href={`https://sepolia.basescan.org/address/${t.address}`} target="_blank" rel="noreferrer" className="text-blue-400">
                        查看
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </WalletConnect>
  );
}
