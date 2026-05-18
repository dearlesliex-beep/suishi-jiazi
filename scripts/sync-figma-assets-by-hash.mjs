/**
 * 从 Figma 全文件导出 SVG，用内容 SHA1（40 位 hex）与 index.html 中
 * http://localhost:3845/assets/<hash>.svg 的 hash 对齐，写入 assets/<hash>.svg
 *
 * 用法:
 *   $env:FIGMA_TOKEN="figd_xxx"
 *   node scripts/sync-figma-assets-by-hash.mjs
 *
 * 依赖: Figma Personal Access Token（与 Figma 设计文件访问权限一致）
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { pipeline } from 'stream/promises';
import { createWriteStream } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');

const FILE_KEY = 'RerW11FfSdGHYZhxVU1RGO';
let TOKEN = process.env.FIGMA_TOKEN || process.env.FIGMA_ACCESS_TOKEN;
const TOKEN_FILE = path.join(ROOT, '.figma-token');
if (!TOKEN && fs.existsSync(TOKEN_FILE)) {
  TOKEN = fs.readFileSync(TOKEN_FILE, 'utf8').trim();
}

const TARGET_HASHES = new Set([
  'b8f2ee2a0f8cafac93072710f60ffa8b5b3b55b4',
  '366749e165bfcaf79f124ab0b03441c0c3ba7cb9',
  '29d9315fbebf301a9afa9e89a4d4360e3ca3eeca',
  '5929a5b14fc0b1edafa418789da7bb6698cad7be',
  '9415ef526637083f7aca9ce278c26fb96517e9ae',
  '6d480e9ab52efe349f81dec5d0d8ec7258924eb3',
  '37fc1b710bd2d6d1dfc6260270ae83c70c021f87',
  'dcb7fc29d557c9ea7e95a7ba15daff01b68e2e11',
  'af28c509d35b73c8cf7cf4be61147a41759c170c',
  '2927d64fd0385f5ee00c03ad9f6802160be37c56',
  '82cc950b07a57d8b2d3cfcd2b64372b091442010',
  '563a1eb4d865f672dccc43845b525a532aab5be5',
  '05fe26493f8ba0a4ae091c6ee6307f433dd5e25f',
  'b3c56a48a33191b46ad9d7c1ec4c268cf2c4dd88',
  'fe60d10318982aecb4cfafd2cf70a7bad9761418',
  'aceaf7f46ee417a017b98f049cf4e79e8277e776',
  'c0e0498202caf8047fded2be8866b7dd7138a4d6',
  '1f4a7d6392c7b8582ae7b93a6890a004819cb321',
  '9fffa5a3cf6ce7f945edbcf15a44915a228c16c6',
  '0f842ff187c270b63dc0c964240e7342aef8f443',
  'db3969269a072ca2320d151b757f6cd0bae43168',
  'b2c75bf0fee20b67e9debb45665c09a88497b437',
  'b98dfab331abce65c4a60b1f8efd31057a85ffb1',
  '10089fdb60b79b536801fc2238c241008beaf77d',
  'a6f54963455cd6a5d327d0f619f70c31660cdbdc',
  'e47f26ec1b030e6f092f02f1d7252fd624ff3729',
]);

if (!TOKEN) {
  console.error('缺少 FIGMA_TOKEN。在 Figma → Settings → Security 创建 Personal access token 后重试。');
  process.exit(1);
}

function sha1Hex(buf) {
  return crypto.createHash('sha1').update(buf).digest('hex');
}

async function figmaFetch(url) {
  const res = await fetch(url, { headers: { 'X-Figma-Token': TOKEN } });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json();
}

async function requestSvgUrls(ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 40) {
    const chunk = ids.slice(i, i + 40);
    const q = new URLSearchParams();
    q.set('ids', chunk.join(','));
    q.set('format', 'svg');
    const url = `https://api.figma.com/v1/images/${FILE_KEY}?${q.toString()}`;
    const data = await figmaFetch(url);
    Object.assign(out, data.images || {});
    await new Promise((r) => setTimeout(r, 350));
  }
  return out;
}

const EXPORT_TYPES = new Set([
  'FRAME',
  'GROUP',
  'RECTANGLE',
  'ELLIPSE',
  'VECTOR',
  'BOOLEAN_OPERATION',
  'STAR',
  'LINE',
  'POLYGON',
  'COMPONENT',
  'INSTANCE',
  'TEXT',
]);

function collectNodeIds(node, acc, depth = 0) {
  if (!node || depth > 40) return;
  if (node.id && EXPORT_TYPES.has(node.type)) acc.push(node.id);
  if (node.children) {
    for (const ch of node.children) collectNodeIds(ch, acc, depth + 1);
  }
}

async function download(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(String(res.status));
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  fs.mkdirSync(ASSETS, { recursive: true });

  console.log('拉取 Figma 文件结构…');
  const fileJson = await figmaFetch(
    `https://api.figma.com/v1/files/${FILE_KEY}?depth=50`,
  );

  const acc = [];
  for (const page of fileJson.document.children || []) {
    collectNodeIds(page, acc);
  }

  const uniqueIds = [...new Set(acc)];
  console.log('可导出节点数:', uniqueIds.length);

  const urlMap = await requestSvgUrls(uniqueIds);
  const matched = new Set();
  let checked = 0;

  for (const id of uniqueIds) {
    const u = urlMap[id];
    if (!u) continue;
    try {
      const buf = await download(u);
      checked++;
      const h = sha1Hex(buf);
      if (TARGET_HASHES.has(h)) {
        const dest = path.join(ASSETS, `${h}.svg`);
        fs.writeFileSync(dest, buf);
        matched.add(h);
        console.log('匹配', h.slice(0, 12) + '…', id, fileJson.name);
      }
    } catch (e) {
      /* skip */
    }
  }

  const missing = [...TARGET_HASHES].filter((x) => !matched.has(x));
  console.log('\n已写入', matched.size, '/', TARGET_HASHES.size, '（校验 SHA1）');
  console.log('已检查下载', checked, '个导出');
  if (missing.length) {
    console.log('\n未匹配（SHA1 不一致或节点未包含）:', missing.length, '个');
    console.log('可能原因: Figma 导出 SVG 与 Dev Mode 资源字节不一致。请打开 Figma 设计侧本地预览（localhost:3845）时再运行一次下载脚本，或手动把资源导出为 SVG 放入 assets/ 下对应文件名。');
    missing.slice(0, 8).forEach((h) => console.log(' ', h + '.svg'));
    if (missing.length > 8) console.log(' …');
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
