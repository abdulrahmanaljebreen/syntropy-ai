import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { tools, createTools, createBundleStore, DEFAULT_ROOT } from '../core.mjs';

const text = async (name, args) => {
  const r = await tools[name].handler(args);
  assert.ok(r?.content?.[0]?.text, `${name} returned text`);
  return r.content[0].text;
};

test('exposes the 11 tools', () => {
  assert.deepEqual(Object.keys(tools).sort(), [
    'find_links', 'find_tokens', 'get_component', 'get_guideline', 'get_pattern',
    'lint_ui', 'lookup', 'research_plan', 'search_components', 'search_icons', 'start_intake',
  ]);
});

test('search_components("button") returns Button 417:2 first', async () => {
  const out = await text('search_components', { query: 'button' });
  const firstRow = out.split('\n').find((l) => l.startsWith('| ') && !l.startsWith('| Name'));
  assert.match(firstRow, /\| Button \| `417:2` \|/);
});

test('search_components filters by family', async () => {
  const out = await text('search_components', { query: 'button', family: '06' });
  assert.match(out, /BackButton/);
  assert.doesNotMatch(out, /\| Button \| `417:2`/);
});

test('get_component resolves name, page slug and fuzzy typo', async () => {
  const a = await text('get_component', { name: 'Button' });
  assert.match(a, /node-id=417-2/);
  assert.match(a, /\| Variant \| `variant` \| VARIANT \|/);
  assert.match(a, /knowledge\/examples\/components\/button\//);
  const b = await text('get_component', { name: 'bottom-sheet' });
  assert.match(b, /# BottomSheet/);
  const c = await text('get_component', { name: 'Buton' });
  assert.match(c, /# Button/);
});

test('find_tokens("brand button background") includes bg/brand/primary', async () => {
  const out = await text('find_tokens', { intent: 'brand button background' });
  assert.match(out, /`bg\/brand\/primary`/);
  const firstRow = out.split('\n').find((l) => l.startsWith('| `'));
  assert.match(firstRow, /`bg\/brand\/primary`/);
});

test('find_tokens understands common intents', async () => {
  assert.match((await text('find_tokens', { intent: 'muted text' })).split('\n').find((l) => l.startsWith('| `')), /text\/muted/);
  assert.match((await text('find_tokens', { intent: 'error border' })).split('\n').find((l) => l.startsWith('| `')), /border\/error/);
  assert.match(await text('find_tokens', { intent: 'spacing between sections' }), /space\/2xl/);
  assert.match(await text('find_tokens', { intent: 'gap between text and button' }), /text or last field to the buttons under it `space\/lg`/);
  assert.doesNotMatch(await text('find_tokens', { intent: 'muted text' }), /Spacing by relationship/);
  assert.doesNotMatch(await text('find_tokens', { intent: 'brand background' }), /Color\/Primary/);
});

test('search_icons("wallet") returns wallet icons, Arabic works', async () => {
  const out = await text('search_icons', { meaning: 'wallet' });
  assert.match(out, /`wallet`/);
  const ar = await text('search_icons', { meaning: 'محفظة' });
  assert.match(ar, /wallet/);
  const del = await text('search_icons', { meaning: 'delete' });
  assert.match(del, /trash|delete|bin/);
});

test('start_intake with no answers returns question 1', async () => {
  const out = await text('start_intake', {});
  assert.match(out, /question 1 of 6/);
  assert.match(out, /What are you making\?/);
});

test('start_intake skips questions answered by the request', async () => {
  const out = await text('start_intake', { request: 'Redesign the withdraw screen in the mobile app for retail investors' });
  assert.doesNotMatch(out, /question 1 of 6/);
  assert.match(out, /question 4 of 6/);
});

test('start_intake with all answers returns a brief', async () => {
  const out = await text('start_intake', {
    answers: {
      kind: 'new-screen', audience: 'retail-investor', surface: 'app-compact',
      job: 'Help investors withdraw; success = withdraw_completed', existing: 'none', stakes: ['money-movement'],
    },
  });
  assert.match(out, /Syntropy brief/);
  assert.match(out, /research_plan/);
  assert.match(out, /search_components/);
});

test('start_intake: a small request is quick, with guesses and no question', async () => {
  for (const request of [
    'design a back-office approval card where a compliance officer accepts or rejects a PEP investor, with the list of risk factors',
    'design the empty state of the portfolio tab in the app',
    'صمم حالة التحميل لقائمة الصفقات في الويب',
    'the empty state of the goals tab',
  ]) {
    const out = await text('start_intake', { request });
    assert.match(out, /Syntropy brief: quick/, request);
    assert.match(out, /Say "full" for the full process/);
    assert.match(out, /lookup/);
    assert.doesNotMatch(out, /question \d of 6/);
  }
});

test('start_intake: the quick brief names the existing patterns for the job', async () => {
  const c = await text('start_intake', { request: 'design the loading state for the deals list on web' });
  assert.match(c, /patterns: \["deal-list","errors-and-recovery"\]/);
  assert.match(c, /Syntropy brief: quick/);
  const a = await text('start_intake', { request: 'a back-office approval card for the compliance team' });
  assert.match(a, /"backoffice-tables"/);
  assert.match(c, /guidelines: \["states"\]/);
  assert.doesNotMatch(a, /guidelines: \["states"\]/);
  const none = await text('start_intake', { request: 'a small badge' });
  assert.match(none, /get_pattern\(\)/);
});

test('start_intake: money, returns, fees, personal data, disclosure and flows are always full', async () => {
  for (const request of [
    'design the withdraw to bank screen in the app',
    'design a deal card showing the expected return',
    'a fees summary row for the back-office',
    'a Nafath identity check screen',
    'the Sharia disclosure section of the deal page',
    'the onboarding flow',
    'design 5 screens for goals',
    'شاشة سحب الأرباح',
    'design the loading and error states for the deals list on web',
    'all the states for the portfolio screen',
    'صمم حالات الخطأ لقائمة الصفقات',
  ]) {
    const out = await text('start_intake', { request, size: 'quick' });
    assert.doesNotMatch(out, /Syntropy brief: quick/, request);
    assert.match(out, /question \d of 6/, request);
    assert.match(out, /Quick is not available here/, request);
  }
});

test('start_intake: size full runs the interview even for small work', async () => {
  const out = await text('start_intake', { request: 'design the empty state of the portfolio tab in the app', size: 'full' });
  assert.match(out, /question \d of 6/);
  assert.doesNotMatch(out, /Syntropy brief: quick/);
  assert.match(out, /Full process \(asked for\)/);
});

test('get_component shows the written guidance, never [object Object]', async () => {
  const out = await text('get_component', { name: 'Tag' });
  assert.doesNotMatch(out, /\[object Object\]/);
  assert.match(out, /\*\*Use when:\*\*/);
  assert.match(out, /IssuanceStatusBadge/);
  const s = await text('search_components', { query: 'tag' });
  assert.doesNotMatch(s, /\[object Object\]/);
});

test('lookup answers a whole job in one call', async () => {
  const out = await text('lookup', {
    components: ['Button', 'Tag'], tokens: ['muted text', 'gap between text and buttons'], icons: ['close'], guidelines: ['empty states'],
  });
  assert.match(out, /# Button/);
  assert.match(out, /# Tag/);
  assert.match(out, /text\/muted/);
  assert.match(out, /Spacing by relationship/);
  assert.match(out, /Icons for "close"/);
  assert.doesNotMatch(out, /## Guide \(/);
  assert.ok(out.length < 32500);
  assert.match(await text('lookup', {}), /Pass at least one/);
});

test('find_links groups by category', async () => {
  const out = await text('find_links', { topic: 'saudi investing' });
  assert.match(out, /### saudi-investing/);
});

test('research_plan lists tools with queries and KSA benchmarks', async () => {
  const out = await text('research_plan', { task: 'withdraw to bank', region: 'KSA' });
  assert.match(out, /### Lazyweb/);
  assert.match(out, /- "withdraw to bank/);
  assert.match(out, /## Benchmark apps/);
  assert.match(out, /\(KSA|\(GCC/);
});

test('get_guideline and get_pattern answer or degrade cleanly', async () => {
  for (const topic of ['spacing', 'space between text and button', 'المسافات بين النص والزر']) {
    assert.match(await text('get_guideline', { topic }), /^Spacing by relationship/, topic);
  }
  assert.doesNotMatch(await text('get_guideline', { topic: 'letter spacing' }), /Spacing by relationship/);
  const g = await text('get_guideline', { topic: 'contrast' });
  assert.ok(g.length > 20);
  const p = await text('get_pattern', {});
  assert.ok(/Patterns|not available yet/.test(p));
});

test('outputs are capped near 6k chars', async () => {
  const out = await text('get_component', { name: 'Button' });
  assert.ok(out.length <= 6200, `length ${out.length}`);
});

test('missing knowledge degrades with "not available yet"', async () => {
  const { tools: empty } = createTools({ store: createBundleStore({}) });
  for (const [name, args] of [['search_components', { query: 'x' }], ['find_tokens', { intent: 'x' }], ['search_icons', { meaning: 'x' }], ['get_pattern', {}], ['lint_ui', { source: 'a{}' }]]) {
    const r = await empty[name].handler(args);
    assert.match(r.content[0].text, /not available yet/, name);
  }
});

const lintExists = fs.existsSync(path.join(DEFAULT_ROOT, 'lint/index.mjs'));
test('lint_ui flags #4daa57 as no-raw-color', { skip: lintExists ? false : 'lint/index.mjs not written yet' }, async () => {
  const out = await text('lint_ui', { source: '.cta { background: #4daa57; }\n', filename: 'styles.css' });
  assert.match(out, /no-raw-color/);
});

test('lint_ui reads a file by path, so the code is not sent twice', { skip: lintExists ? false : 'lint/index.mjs not written yet' }, async () => {
  const f = path.join(fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'lint-')), 'styles.css');
  fs.writeFileSync(f, '.cta { background: #4daa57; }\n');
  assert.match(await text('lint_ui', { path: f }), /no-raw-color/);
  assert.match(await text('lint_ui', { path: f + '.missing' }), /Could not read/);
  assert.match(await text('lint_ui', {}), /Pass `source`/);
});

test('lint_ui formats findings from any lintSource implementation', async () => {
  const fake = { lintSource: (src) => [{ rule: 'no-raw-color', severity: 'error', line: 1, column: 20, message: 'Raw color #4daa57', fix: 'var(--bg-brand-primary)' }] };
  const { tools: t } = createTools({ store: createBundleStore({}, { lint: fake }) });
  const r = await t.lint_ui.handler({ source: '.a { background: #4daa57 }', filename: 'a.css' });
  assert.match(r.content[0].text, /\| 1:20 \| error \| `no-raw-color` \|/);
});
