import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JOURNAL_ARTICLES } from '../src/features/journal/data/journalData';
import { blankSection, blankTranslation, createDemoArticles, localImage, readingMinutes, suggestSlug, toPreviewArticle, validSlug } from '../src/admin/journal/articleDemo';

test('editable copies preserve original localized editorial content', () => {
  const originals = JSON.stringify(JOURNAL_ARTICLES);
  const records = createDemoArticles();
  assert.equal(records.length, JOURNAL_ARTICLES.length);
  for (let i = 0; i < records.length; i++) {
    const original = JOURNAL_ARTICLES[i];
    for (const locale of ['en', 'fa'] as const) {
      const draft = records[i].translations[locale]!;
      const view = toPreviewArticle(draft, records[i].id);
      const oldContent = locale === 'en' ? original.contentEn : original.contentFa;
      const content = locale === 'en' ? view.contentEn : view.contentFa;
      assert.equal(content.lead, oldContent.lead);
      assert.equal(content.sections.length, oldContent.sections.length);
      assert.equal(draft.slug, original.slug);
      assert.equal(view.featured, !!original.featured);
      assert.equal(view.image, original.image);
      assert.deepEqual(view.tagsEn, locale === 'en' ? original.tagsEn : original.tagsFa);
      for (let j = 0; j < content.sections.length; j++) {
        assert.equal(content.sections[j].heading || '', oldContent.sections[j].heading || '');
        assert.deepEqual(content.sections[j].paragraphs, oldContent.sections[j].paragraphs);
        assert.deepEqual(content.sections[j].quote, oldContent.sections[j].quote);
        assert.deepEqual(content.sections[j].callout, oldContent.sections[j].callout);
        assert.deepEqual(content.sections[j].bulletPoints, oldContent.sections[j].bulletPoints);
      }
    }
  }
  records[0].translations.en!.sections[0].paragraphs = 'Edited demo';
  assert.notEqual(records[0].translations.fa!.sections[0].paragraphs, 'Edited demo');
  assert.equal(JSON.stringify(JOURNAL_ARTICLES), originals);
});

test('ordered sections create matching contents, quotations and callouts', () => {
  const t = blankTranslation();
  t.lead = 'Introduction';
  t.sections = [
    { ...blankSection(), id: 'b', heading: 'Second', paragraphs: 'First paragraph\n\nSecond paragraph', bullets: 'A\nB', quote: 'Quote', citation: 'Author', calloutType: 'warning', calloutTitle: 'Careful', calloutText: 'Warning text' },
    { ...blankSection(), id: 'c', paragraphs: 'No heading' },
    { ...blankSection(), id: 'a', heading: 'First' }
  ];
  const view = toPreviewArticle(t, 'test');
  assert.deepEqual(view.headings.map(h => h.id), ['cms-b', 'cms-a']);
  assert.deepEqual(view.contentEn.sections.map(s => s.headingId), ['cms-b','cms-c','cms-a']);
  assert.deepEqual(view.contentEn.sections[0].paragraphs, ['First paragraph','Second paragraph']);
  assert.deepEqual(view.contentEn.sections[0].bulletPoints, ['A','B']);
  assert.deepEqual(view.contentEn.sections[0].callout, {type:'warning',title:'Careful',text:'Warning text'});
  assert.equal(readingMinutes(t), 1);
  t.lead = Array(401).fill('word').join(' ');
  assert.equal(readingMinutes(t), 3);
});

test('locale-specific slug validation and local-only image preview', () => {
  assert.equal(suggestSlug(' A new idea! ', 'en'), 'a-new-idea');
  assert.equal(suggestSlug('طراحی هدفمند', 'fa'), 'طراحی-هدفمند');
  assert.ok(validSlug('طراحی-هدفمند','fa'));
  assert.ok(!validSlug('طراحی-هدفمند','en'));
  assert.ok(!validSlug('invalid/slug','en'));
  assert.equal(localImage('/assets/images/journal/killed-idea.webp'), '/assets/images/journal/killed-idea.webp');
  assert.equal(localImage('https://example.com/photo.jpg'), '');
  assert.equal(localImage('/assets/images/../../private.jpg'), '');
});
