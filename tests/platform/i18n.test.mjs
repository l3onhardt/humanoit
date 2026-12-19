import test from 'node:test'
import assert from 'node:assert/strict'
import {preferredLanguage, translate} from '../../src/i18n/index.js'
import chinese from '../../src/i18n/zh-CN.json' with {type:'json'}

test('the explicit editor language takes precedence over the browser locale', () => {
  assert.equal(preferredLanguage('en', 'zh-CN'), 'en')
  assert.equal(preferredLanguage(null, 'zh-Hans'), 'zh-CN')
  assert.equal(preferredLanguage('zh-CN', 'en-US'), 'zh-CN')
  assert.equal(preferredLanguage('invalid', 'fr'), 'en')
})

test('translations preserve values, unknown messages and names in prompts', () => {
  const t = text => translate(text, 'zh-CN')
  assert.equal(t('Reset Body'), '重置身体')
  assert.equal(t('Height value'), '身高数值')
  assert.equal(t('Up to 186.4 MB of editor files'), '编辑器文件最多需要下载 186.4 MB')
  assert.equal(t('Save changes to “Body” before continuing?'), '继续之前，是否保存对“Body”的更改？')
  assert.equal(t('Body 2026.humanoit'), 'Body 2026.humanoit')
  assert.equal(t('constructor'), 'constructor')
  assert.equal(translate('New Project', 'en'), 'New Project')
  for (const [key, translation] of Object.entries(chinese)) {
    assert.ok(translation.trim(), key)
    const placeholders = value => (value.match(/\{\d+\}/g) || []).sort()
    assert.deepEqual(placeholders(translation), placeholders(key), key)
  }
})
