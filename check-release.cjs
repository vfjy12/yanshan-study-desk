// Verify GitHub CLI release metadata against the exact build to be distributed.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const manifest = require('./manifest.json');

function checkRelease(release) {
  assert.equal(manifest.id, 'yanshan-study-desk');
  assert.equal(manifest.isDesktopOnly, false, '移动端必须可用');
  assert.equal(release.tagName.replace(/^v/, ''), manifest.version, '发布标签与清单版本不一致');
  for (const name of ['manifest.json', 'main.js', 'styles.css']) {
    const asset = release.assets.find(a => a.name === name);
    assert.ok(asset, 'BRAT 缺少独立附件 ' + name);
    assert.equal(asset.state, 'uploaded', name + ' 未上传完成');
    const bytes = fs.readFileSync(path.join(__dirname, name));
    assert.ok(bytes.length > 0 && asset.size === bytes.length, name + ' 大小不符');
    const digest = createHash('sha256').update(bytes).digest('hex');
    assert.equal(asset.digest, 'sha256:' + digest, name + ' 与本地构建不一致');
  }
}

if (require.main === module) {
  const release = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));
  checkRelease(release);
  console.log('BRAT release verified:', manifest.id, manifest.version);
}
module.exports = checkRelease;
