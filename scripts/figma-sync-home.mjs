/**
 * 从 Figma 拉取「01_Home」帧（node 1:4）子图层并导出到 assets/home/
 * 用法（PowerShell）:
 *   $env:FIGMA_TOKEN="你的个人访问令牌"
 *   node scripts/figma-sync-home.mjs
 *
 * 令牌: Figma → Settings → Security → Personal access tokens
 *
 * 产出:
 *   assets/home/*.svg  （按图层名生成文件名）
 *   assets/home/manifest.json  （绝对盒模型，相对 01_Home 画板左上）
 */

import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream/promises';
import { createWriteStream } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'home');
const ALIAS_PATH = path.join(__dirname, 'figma-home-aliases.json');

const FILE_KEY = 'RerW11FfSdGHYZhxVU1RGO';
const FRAME_ID = '1:4';
const TOKEN = process.env.FIGMA_TOKEN || process.env.FIGMA_ACCESS_TOKEN;

if (!TOKEN) {
  console.error('请设置环境变量 FIGMA_TOKEN（或 FIGMA_ACCESS_TOKEN）');
  process.exit(1);
}

async function figmaFetch(url) {
  const res = await fetch(url, {
    headers: { 'X-Figma-Token': TOKEN },
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Figma API ${res.status}: ${t.slice(0, 400)}`);
  }
  return res.json();
}

function sanitizeBase(name) {
  const s = String(name || 'layer')
    .trim()
    .replace(/[/\\?%*:|"<>]/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 96);
  return s || 'layer';
}

/**
 * 收集所有可导出节点 id、名称（含嵌套），用于切片导出
 */
function collectExportNodes(node, list, depth = 0, rootId = null) {
  if (!node || node.visible === false) return;
  if (rootId && node.id === rootId) {
    if (node.children) {
      for (const ch of node.children) {
        collectExportNodes(ch, list, depth, rootId);
      }
    }
    return;
  }
  const t = node.type;
  const name = node.name || 'unnamed';
  // 跳过过大框架时可在此过滤；默认导出 FRAME/GROUP/COMPONENT/INSTANCE 及常见矢量/位图
  if (
    [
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
    ].includes(t)
  ) {
    list.push({ id: node.id, name, type: t });
  }
  if (node.children && depth < 24) {
    for (const ch of node.children) {
      collectExportNodes(ch, list, depth + 1, rootId || node.id);
    }
  }
}

/** 仅导出有尺寸的节点，避免空图 */
function filterWithBounds(nodes, boxMap) {
  return nodes.filter((n) => {
    const box = boxMap.get(n.id);
    return box && box.width > 1 && box.height > 1;
  });
}

/** 建立 id -> absoluteBoundingBox */
function collectBoxes(node, map) {
  if (!node) return;
  if (node.absoluteBoundingBox && node.id) {
    map.set(node.id, node.absoluteBoundingBox);
  }
  if (node.children) {
    for (const ch of node.children) collectBoxes(ch, map);
  }
}

/** 将绝对坐标转为相对 frame 左上角 */
function relBox(frameBox, nodeBox) {
  if (!frameBox || !nodeBox) return null;
  return {
    x: Math.round((nodeBox.x - frameBox.x) * 100) / 100,
    y: Math.round((nodeBox.y - frameBox.y) * 100) / 100,
    width: Math.round(nodeBox.width * 100) / 100,
    height: Math.round(nodeBox.height * 100) / 100,
  };
}

async function requestImageUrls(ids, format = 'svg') {
  if (!ids.length) return {};
  const batch = [];
  for (let i = 0; i < ids.length; i += 45) {
    const chunk = ids.slice(i, i + 45);
    const q = new URLSearchParams();
    q.set('ids', chunk.join(','));
    q.set('format', format);
    if (format === 'png') q.set('scale', '2');
    const url = `https://api.figma.com/v1/images/${FILE_KEY}?${q.toString()}`;
    const data = await figmaFetch(url);
    Object.assign(batch, data.images || {});
    if (data.err) console.warn('images warn:', data.err);
  }
  return batch;
}

async function download(url, destPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status} ${destPath}`);
  await pipeline(res.body, createWriteStream(destPath));
}

function loadAliases() {
  try {
    if (!fs.existsSync(ALIAS_PATH)) return {};
    return JSON.parse(fs.readFileSync(ALIAS_PATH, 'utf8'));
  } catch (e) {
    console.warn('读取 figma-home-aliases.json 失败，将使用 Figma 图层名:', e.message);
    return {};
  }
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const ALIASES = loadAliases();

  const nodesJson = await figmaFetch(
    `https://api.figma.com/v1/files/${FILE_KEY}/nodes?ids=${encodeURIComponent(FRAME_ID)}&depth=30`,
  );

  const root = nodesJson.nodes?.[FRAME_ID]?.document;
  if (!root) {
    console.error('未找到节点', FRAME_ID, Object.keys(nodesJson.nodes || {}));
    process.exit(1);
  }

  const frameBox = root.absoluteBoundingBox;
  const boxMap = new Map();
  collectBoxes(root, boxMap);
  if (frameBox) boxMap.set(root.id, frameBox);

  const all = [];
  collectExportNodes(root, all, 0, root.id);
  const withBounds = filterWithBounds(all, boxMap);

  // 优先按「直接子节点」导出整组（减少碎文件）；若子节点过少则导出全部收集到的节点
  const direct =
    root.children?.filter((c) => c.visible !== false) || [];

  let exportList = direct.length
    ? direct.map((c) => ({
        id: c.id,
        name: c.name,
        type: c.type,
      }))
    : withBounds;

  exportList = filterWithBounds(exportList, boxMap);
  if (!exportList.length) exportList = withBounds;

  const ids = exportList.map((e) => e.id);
  const urls = await requestImageUrls(ids, 'svg');

  const manifest = {
    fileKey: FILE_KEY,
    frameId: FRAME_ID,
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
    const dest = path.join(OUT, fileName);
    try {
      await download(url, dest);
      console.log('保存', fileName);
    } catch (e) {
      console.warn('下载失败', item.name, e.message);
      continue;
    }

    const rel = relBox(frameBox, boxMap.get(item.id));
    manifest.layers.push({
      id: item.id,
      name: item.name,
      type: item.type,
      file: `assets/home/${fileName}`,
      box: rel,
    });
  }

  // 额外导出整张首页帧为 PNG 2x 对照（可选）
  try {
    const pngUrls = await requestImageUrls([root.id], 'png');
    const pUrl = pngUrls[root.id];
    if (pUrl) {
      await download(pUrl, path.join(OUT, '_frame_01_home@2x.png'));
      manifest.preview2x = 'assets/home/_frame_01_home@2x.png';
      console.log('保存 _frame_01_home@2x.png');
    }
  } catch (e) {
    console.warn('整帧 PNG 导出跳过:', e.message);
  }

  fs.writeFileSync(
    path.join(OUT, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8',
  );
  console.log('完成。manifest:', path.join(OUT, 'manifest.json'));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
