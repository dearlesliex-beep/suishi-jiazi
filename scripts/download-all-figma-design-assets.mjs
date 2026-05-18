/**
 * 从 Figma 设计文件拉取全部图片类资源到 assets/（不修改 HTML）
 * - 嵌入位图（file.images）→ assets/figma-raster/<ref>.<ext>
 * - 全文件可导出矢量节点 → assets/<sha1>.svg（内容去重，与 Dev Mode hash 一致）
 * - 01_Home 帧（node 1:4）直接子图层 → assets/home/*.svg + manifest.json
 *
 * 用法（PowerShell）:
 *   $env:FIGMA_TOKEN="figd_你的令牌"
 *   node scripts/download-all-figma-design-assets.mjs
 *
 * 或在项目根创建单行文件 .figma-token（勿提交 git）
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
const RASTER_DIR = path.join(ASSETS, 'figma-raster');
const HOME_OUT = path.join(ASSETS, 'home');

const FILE_KEY = 'RerW11FfSdGHYZhxVU1RGO';
const HOME_FRAME_ID = '1:4';

let TOKEN = process.env.FIGMA_TOKEN || process.env.FIGMA_ACCESS_TOKEN;
const TOKEN_FILE = path.join(ROOT, '.figma-token');
if (!TOKEN && fs.existsSync(TOKEN_FILE)) {
  TOKEN = fs.readFileSync(TOKEN_FILE, 'utf8').trim();
}

if (!TOKEN) {
  console.error(
    '缺少 FIGMA_TOKEN。请在 Figma → Settings → Security 创建 Personal access token，\n' +
      '然后执行: $env:FIGMA_TOKEN="figd_..." ; node scripts/download-all-figma-design-assets.mjs\n' +
      '或在项目根创建 .figma-token（单行令牌）。',
  );
  process.exit(1);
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

const HOME_EXPORT_TYPES = new Set([
  'FRAME',
  'GROUP',
  'COMPONENT',
  'INSTANCE',
  'RECTANGLE',
  'ELLIPSE',
  'VECTOR',
  'BOOLEAN_OPERATION',
  'STAR',
  'LINE',
  'TEXT',
]);

const ALIAS_PATH = path.join(__dirname, 'figma-home-aliases.json');

async function figmaFetch(url) {
  const res = await fetch(url, { headers: { 'X-Figma-Token': TOKEN } });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Figma API ${res.status}: ${t.slice(0, 500)}`);
  }
  return res.json();
}

function sha1Hex(buf) {
  return crypto.createHash('sha1').update(buf).digest('hex');
}

function extFromBuffer(buf) {
  if (buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47)
    return 'png';
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xd8) return 'jpg';
  if (
    buf.length >= 12 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    String.fromCharCode(...buf.slice(8, 12)) === 'WEBP'
  )
    return 'webp';
  return 'png';
}

async function downloadToBuffer(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function downloadStream(url, destPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status}`);
  await pipeline(res.body, createWriteStream(destPath));
}

async function requestImageUrls(ids, format) {
  const batch = {};
  for (let i = 0; i < ids.length; i += 45) {
    const chunk = ids.slice(i, i + 45);
    const q = new URLSearchParams();
    q.set('ids', chunk.join(','));
    q.set('format', format);
    if (format === 'png') q.set('scale', '2');
    const url = `https://api.figma.com/v1/images/${FILE_KEY}?${q.toString()}`;
    const data = await figmaFetch(url);
    Object.assign(batch, data.images || {});
    if (data.err) console.warn('images API warn:', data.err);
    await new Promise((r) => setTimeout(r, 350));
  }
  return batch;
}

function collectNodeIds(node, acc, depth = 0) {
  if (!node || depth > 50) return;
  if (node.id && EXPORT_TYPES.has(node.type)) acc.push(node.id);
  if (node.children) {
    for (const ch of node.children) collectNodeIds(ch, acc, depth + 1);
  }
}

function sanitizeBase(name) {
  const s = String(name || 'layer')
    .trim()
    .replace(/[/\\?%*:|"<>]/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 96);
  return s || 'layer';
}

function collectExportNodes(node, list, depth = 0, rootId = null) {
  if (!node || node.visible === false) return;
  if (rootId && node.id === rootId) {
    if (node.children) {
      for (const ch of node.children) collectExportNodes(ch, list, depth, rootId);
    }
    return;
  }
  const t = node.type;
  const name = node.name || 'unnamed';
  if (HOME_EXPORT_TYPES.has(t)) {
    list.push({ id: node.id, name, type: t });
  }
  if (node.children && depth < 24) {
    for (const ch of node.children) collectExportNodes(ch, list, depth + 1, rootId || node.id);
  }
}

function collectBoxes(node, map) {
  if (!node) return;
  if (node.absoluteBoundingBox && node.id) {
    map.set(node.id, node.absoluteBoundingBox);
  }
  if (node.children) {
    for (const ch of node.children) collectBoxes(ch, map);
  }
}

function filterWithBounds(nodes, boxMap) {
  return nodes.filter((n) => {
    const box = boxMap.get(n.id);
    return box && box.width > 1 && box.height > 1;
  });
}

function relBox(frameBox, nodeBox) {
  if (!frameBox || !nodeBox) return null;
  return {
    x: Math.round((nodeBox.x - frameBox.x) * 100) / 100,
    y: Math.round((nodeBox.y - frameBox.y) * 100) / 100,
    width: Math.round(nodeBox.width * 100) / 100,
    height: Math.round(nodeBox.height * 100) / 100,
  };
}

function loadAliases() {
  try {
    if (!fs.existsSync(ALIAS_PATH)) return {};
    return JSON.parse(fs.readFileSync(ALIAS_PATH, 'utf8'));
  } catch (e) {
    console.warn('读取 figma-home-aliases.json 失败:', e.message);
    return {};
  }
}

async function downloadRasters(fileJson) {
  const imagesMap = fileJson.images || {};
  const entries = Object.entries(imagesMap).filter(([, u]) => u);
  if (!entries.length) {
    console.log('无嵌入位图（file.images 为空）');
    return 0;
  }
  fs.mkdirSync(RASTER_DIR, { recursive: true });
  let ok = 0;
  for (const [ref, url] of entries) {
    const safe = String(ref).replace(/[^a-zA-Z0-9_-]/g, '_');
    try {
      const buf = await downloadToBuffer(url);
      const ext = extFromBuffer(buf);
      const dest = path.join(RASTER_DIR, `${safe}.${ext}`);
      fs.writeFileSync(dest, buf);
      ok++;
      console.log('位图', path.relative(ASSETS, dest));
    } catch (e) {
      console.warn('位图失败', ref, e.message);
    }
  }
  return ok;
}

async function exportAllSvgByHash(fileJson) {
  const acc = [];
  for (const page of fileJson.document.children || []) {
    collectNodeIds(page, acc);
  }
  const uniqueIds = [...new Set(acc)];
  console.log('请求 SVG 导出 URL，节点数:', uniqueIds.length);

  const urlMap = await requestImageUrls(uniqueIds, 'svg');
  const seen = new Set();
  let written = 0;
  for (const id of uniqueIds) {
    const u = urlMap[id];
    if (!u) continue;
    try {
      const buf = await downloadToBuffer(u);
      if (buf.length < 24) continue;
      const h = sha1Hex(buf);
      if (seen.has(h)) continue;
      seen.add(h);
      const dest = path.join(ASSETS, `${h}.svg`);
      fs.writeFileSync(dest, buf);
      written++;
    } catch {
      /* skip */
    }
  }
  console.log('已写入唯一 SVG（按 SHA1）:', written);
  return written;
}

async function exportHomeFrame() {
  fs.mkdirSync(HOME_OUT, { recursive: true });
  const ALIASES = loadAliases();

  const nodesJson = await figmaFetch(
    `https://api.figma.com/v1/files/${FILE_KEY}/nodes?ids=${encodeURIComponent(HOME_FRAME_ID)}&depth=30`,
  );

  const root = nodesJson.nodes?.[HOME_FRAME_ID]?.document;
  if (!root) {
    console.warn('未找到 01_Home 节点', HOME_FRAME_ID);
    return;
  }

  const frameBox = root.absoluteBoundingBox;
  const boxMap = new Map();
  collectBoxes(root, boxMap);
  if (frameBox) boxMap.set(root.id, frameBox);

  const all = [];
  collectExportNodes(root, all, 0, root.id);
  const withBounds = filterWithBounds(all, boxMap);
  const direct = root.children?.filter((c) => c.visible !== false) || [];
  let exportList = direct.length
    ? direct.map((c) => ({ id: c.id, name: c.name, type: c.type }))
    : withBounds;
  exportList = filterWithBounds(exportList, boxMap);
  if (!exportList.length) exportList = withBounds;

  const urls = await requestImageUrls(
    exportList.map((e) => e.id),
    'svg',
  );
  const manifest = {
    fileKey: FILE_KEY,
    frameId: HOME_FRAME_ID,
    frame: frameBox,
    layers: [],
  };
  const usedNames = new Map();

  for (const item of exportList) {
    const url = urls[item.id];
    if (!url) {
      console.warn('跳过（无导出 URL）:', item.name, item.id);
      continue;
    }
    let fileName;
    if (ALIASES[item.name]) {
      fileName = String(ALIASES[item.name]).replace(/^.*[/\\]/, '');
      if (!fileName.endsWith('.svg')) fileName += '.svg';
    } else {
      let base = sanitizeBase(item.name);
      const n = (usedNames.get(base) || 0) + 1;
      usedNames.set(base, n);
      fileName = n > 1 ? `${base}_${n}.svg` : `${base}.svg`;
    }
    const dest = path.join(HOME_OUT, fileName);
    try {
      await downloadStream(url, dest);
      console.log('home/', fileName);
    } catch (e) {
      console.warn('home 下载失败', item.name, e.message);
      continue;
    }
    manifest.layers.push({
      id: item.id,
      name: item.name,
      type: item.type,
      file: `assets/home/${fileName}`,
      box: relBox(frameBox, boxMap.get(item.id)),
    });
  }

  try {
    const pngUrls = await requestImageUrls([root.id], 'png');
    const pUrl = pngUrls[root.id];
    if (pUrl) {
      await downloadStream(pUrl, path.join(HOME_OUT, '_frame_01_home@2x.png'));
      manifest.preview2x = 'assets/home/_frame_01_home@2x.png';
      console.log('home/_frame_01_home@2x.png');
    }
  } catch (e) {
    console.warn('整帧 PNG 跳过:', e.message);
  }

  fs.writeFileSync(path.join(HOME_OUT, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log('home manifest 已写入');
}

async function main() {
  fs.mkdirSync(ASSETS, { recursive: true });
  console.log('拉取 Figma 文件 JSON…');
  const fileJson = await figmaFetch(`https://api.figma.com/v1/files/${FILE_KEY}?depth=50`);
  console.log('文件:', fileJson.name);

  const nR = await downloadRasters(fileJson);
  console.log('嵌入位图文件数:', nR);

  await exportAllSvgByHash(fileJson);
  await exportHomeFrame();

  console.log('全部完成。资源目录:', ASSETS);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
