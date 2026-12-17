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

test('rich text selection preserves text and independent formatting marks', async () => {
  const { markRange, runText, normalizeRuns, safeHref } = await import('../src/features/journal/editorialBody');
  const source = [{ text:'Hello world' }];
  const bold = markRange(source, 6, 11, 'bold');
  assert.deepEqual(bold,[{text:'Hello '},{text:'world',bold:true}]);
  const italic = markRange(bold, 3, 8, 'italic');
  assert.equal(runText(italic),'Hello world');
  assert.deepEqual(italic,[{text:'Hel'},{text:'lo ',italic:true},{text:'wo',bold:true,italic:true},{text:'rld',bold:true}]);
  const linked=markRange(bold,6,11,'href','/en/services');
  assert.equal(linked[1].href,'/en/services');
  assert.equal(linked[1].bold,true);
  assert.deepEqual(markRange(linked,6,11,'href',''),bold);
  assert.deepEqual(markRange(bold,6,11,'bold'),source);
  assert.deepEqual(normalizeRuns([{text:'a',href:'javascript:alert(1)'},{text:'b'}]),[{text:'ab'}]);
  assert.equal(safeHref('/fa/journal/'+encodeURIComponent('طراحی-هدفمند')),'/fa/journal/'+encodeURIComponent('طراحی-هدفمند'));
  assert.equal(safeHref('https://example.com/article'),'https://example.com/article');
  for(const url of ['javascript:alert(1)','data:text/html,x','//example.com','/admin','/en/../admin','/en/%2e%2e/admin','https://user:pass@example.com','/en/journal/a%2Fb','http://example.com'])assert.equal(safeHref(url),'',url);
});

test('ordered rich paragraph and image blocks override legacy text without mutating it', async () => {
  const { sectionBlocks, sectionHasContent, editorialChecks } = await import('../src/admin/journal/articleDemo');
  const t=blankTranslation();
  t.title='Editorial sample';t.slug='editorial-sample';t.lead='Lead';t.excerpt='Summary';
  t.cover='/assets/images/journal/killed-idea.webp';t.coverAlt='Desk';t.author='Demo';t.date='2026-12-01';
  const section={...blankSection(),id:'first',heading:'Heading',paragraphs:'Old text'};
  assert.equal(sectionBlocks(section).length,1);
  t.sections=[{...section,blocks:[
    {id:'one',kind:'paragraph',runs:[{text:'Read more',bold:true,href:'/en/services'}]},
    {id:'photo',kind:'image',src:t.cover,alt:'Desk',caption:'Example'},
    {id:'two',kind:'paragraph',runs:[{text:'Next paragraph',italic:true}]}
  ]}];
  const view=toPreviewArticle(t,'demo');
  assert.deepEqual(view.contentEn.sections[0].bodyBlocks?.map(b=>b.id),['one','photo','two']);
  assert.deepEqual(view.contentEn.sections[0].paragraphs,['Read more','Next paragraph']);
  assert.equal(section.paragraphs,'Old text');
  assert.equal(sectionHasContent(t.sections[0]),true);
  assert.equal(editorialChecks(t,'en').find(c=>c.label==='حداقل یک لینک داخلی')?.ok,true);
  assert.equal(editorialChecks(t,'en').find(c=>c.label==='عنوان اختصاصی SEO')?.ok,false);
});

test('preview renderer escapes text and never creates a live editorial link in preview', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { InlineContent } = await import('../src/features/journal/components/EditorialBody');
  const html=renderToStaticMarkup(createElement(InlineContent,{preview:true,runs:[{text:'<script>alert(1)</script>',bold:true,href:'/en/services'},{text:'unsafe',href:'javascript:alert(1)'}]}));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('<strong>'));
  assert.ok(!html.includes('<a '));
  assert.ok(!html.includes('javascript:'));
});

test('list heading and introduction are optional, localized and counted only with items', () => {
  const t=blankTranslation();
  t.sections=[{...blankSection(),bulletTitle:'Key benefits',bulletIntro:'Here are three reasons',bullets:'Speed\nClarity\nFocus'}];
  const section=toPreviewArticle(t,'test').contentEn.sections[0];
  assert.equal(section.bulletTitle,'Key benefits');
  assert.equal(section.bulletIntro,'Here are three reasons');
  assert.deepEqual(section.bulletPoints,['Speed','Clarity','Focus']);
  t.sections[0].bullets='  ';
  const empty=toPreviewArticle(t,'test').contentEn.sections[0];
  assert.equal(empty.bulletPoints,undefined);
  assert.equal(empty.bulletTitle,undefined);
  assert.equal(empty.bulletIntro,undefined);
  const fa=blankTranslation();
  fa.sections=[{...blankSection(),bulletTitle:'مزایا',bulletIntro:'توضیح فارسی',bullets:'سرعت'}];
  assert.equal(toPreviewArticle(fa,'fa').contentFa.sections[0].bulletTitle,'مزایا');
});

test('callout variants render different colors, SVG icons and localized labels', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { JournalCallout, JournalBulletList } = await import('../src/features/journal/components/JournalSectionExtras');
  const variants = [['tip','emerald','Tip','lightbulb'],['insight','sky','Insight','info'],['warning','amber','Warning','triangle-alert']] as const;
  for (const [type,color,label,icon] of variants) {
    const html=renderToStaticMarkup(createElement(JournalCallout,{isFa:false,callout:{type,title:'Example',text:'<b>Text</b>'}}));
    assert.ok(html.includes('data-callout-type="'+type+'"'));
    assert.ok(html.includes('border-'+color));
    assert.ok(html.includes('aria-label="'+label+'"'));
    assert.ok(html.includes('lucide-'+icon));
    assert.ok(html.includes('&lt;b&gt;Text&lt;/b&gt;'));
  }
  const fa=renderToStaticMarkup(createElement(JournalCallout,{isFa:true,callout:{type:'warning',title:'',text:'نمونه'}}));
  assert.ok(fa.includes('aria-label="هشدار"'));
  const list=renderToStaticMarkup(createElement(JournalBulletList,{items:['Speed','Clarity'],title:'Benefits',intro:'Why it matters'}));
  assert.ok(list.indexOf('Benefits')<list.indexOf('Why it matters'));
  assert.ok(list.indexOf('Why it matters')<list.indexOf('<ul'));
  assert.equal(renderToStaticMarkup(createElement(JournalBulletList,{items:[],title:'Empty'})),'');
  const legacy=renderToStaticMarkup(createElement(JournalBulletList,{items:['Old item']}));
  assert.ok(legacy.includes('Old item'));
  assert.ok(!legacy.includes('<h3'));
});

test('legacy content migrates to a single flow and supports insertion after warnings and lists', async () => {
  const { sectionFlow, sectionHasContent, wordCount } = await import('../src/admin/journal/articleDemo');
  const { insertBlock, moveBodyBlock, newBlock } = await import('../src/features/journal/editorialBody');
  const t=blankTranslation();
  const legacy={...blankSection(),id:'section',heading:'Heading',paragraphs:'Opening paragraph',quote:'Quotation',citation:'Source',
    calloutType:'warning' as const,calloutTitle:'Warning',calloutText:'Be careful',bullets:'First\nSecond',bulletTitle:'Benefits',bulletIntro:'Overview'};
  const flow=sectionFlow(legacy);
  assert.deepEqual(flow.map(b=>b.kind),['paragraph','quote','callout','list']);
  const image={id:'image',kind:'image' as const,src:'/assets/images/journal/killed-idea.webp',alt:'Desk',caption:'Photo'};
  const afterWarning=insertBlock(flow,3,image);
  assert.deepEqual(afterWarning.map(b=>b.kind),['paragraph','quote','callout','image','list']);
  const afterList=moveBodyBlock(afterWarning,3,1);
  assert.deepEqual(afterList.map(b=>b.kind),['paragraph','quote','callout','list','image']);
  assert.equal(flow.length,4);
  assert.deepEqual(moveBodyBlock(flow,0,-1),flow);
  const next=insertBlock(afterList,5,{...newBlock('callout'),id:'second-callout'});
  assert.equal(next.filter(b=>b.kind==='callout').length,2);
  t.sections=[{...legacy,flow:afterList}];
  const view=toPreviewArticle(t,'demo').contentEn.sections[0];
  assert.deepEqual(view.bodyBlocks?.map(b=>b.kind),['paragraph','quote','callout','list','image']);
  assert.equal(view.quote,undefined);
  assert.equal(view.callout,undefined);
  assert.equal(view.bulletPoints,undefined);
  assert.ok(wordCount(t)>0);
  t.sections=[{...legacy,heading:'',flow:[]}];
  assert.equal(sectionHasContent(t.sections[0]),false);
  assert.equal(wordCount(t),0);
  assert.deepEqual(toPreviewArticle(t,'demo').contentEn.sections[0].bodyBlocks,[]);
});

test('ordered preview renders a photo after a list and a second callout', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { EditorialBody } = await import('../src/features/journal/components/EditorialBody');
  const html=renderToStaticMarkup(createElement(EditorialBody,{preview:true,blocks:[
    {id:'warning',kind:'callout',type:'warning',title:'Warning title',text:'Warning content'},
    {id:'list',kind:'list',title:'List title',intro:'List intro',items:['One']},
    {id:'photo',kind:'image',src:'/assets/images/journal/killed-idea.webp',alt:'Desk',caption:'Photo caption'},
    {id:'tip',kind:'callout',type:'tip',title:'Tip title',text:'Tip content'}
  ]}));
  assert.ok(html.indexOf('Warning title')<html.indexOf('List title'));
  assert.ok(html.indexOf('List title')<html.indexOf('Photo caption'));
  assert.ok(html.indexOf('Photo caption')<html.indexOf('Tip title'));
});

test('crop geometry respects aspect ratio, positioning and no upscaling', async()=>{
  const {cropGeometry}=await import('../src/admin/journal/mediaGeometry');
  const settings={ratio:'16:9' as const,zoom:1,x:50,y:50,maxSide:1920};
  const wide=cropGeometry(4000,3000,settings);
  assert.equal(wide.width,4000);assert.equal(wide.height,2250);assert.equal(wide.y,375);
  assert.equal(wide.outWidth,1920);assert.equal(wide.outHeight,1080);
  const square=cropGeometry(4000,3000,{...settings,ratio:'1:1',zoom:2,x:100,y:0,maxSide:512});
  assert.equal(square.width,1500);assert.equal(square.height,1500);assert.equal(square.x,2500);assert.equal(square.y,0);
  assert.equal(square.outWidth,512);assert.equal(square.outHeight,512);
  const small=cropGeometry(320,240,{...settings,ratio:'original'});
  assert.equal(small.outWidth,320);assert.equal(small.outHeight,240);
  assert.throws(()=>cropGeometry(0,240,settings));
});

test('temporary media IDs resolve only through the editor library, with no public blob fallback',async()=>{
  const {previewImage,localImage}=await import('../src/features/journal/editorialBody');
  const {sectionHasContent,editorialChecks}=await import('../src/admin/journal/articleDemo');
  const media='media:example';
  const url='blob:http://localhost:14001/12345678-1234-1234-1234-123456789abc';
  const resolve=(ref:string)=>ref===media?url:localImage(ref);
  const t=blankTranslation();t.cover=media;t.coverAlt='Cover';t.authorAvatar=media;
  t.sections=[{...blankSection(),flow:[{id:'image',kind:'image',src:media,alt:'Alt',caption:'Caption'}]}];
  assert.equal(sectionHasContent(t.sections[0]),false);
  assert.equal(sectionHasContent(t.sections[0],resolve),true);
  assert.equal(toPreviewArticle(t,'demo').image,'');
  const article=toPreviewArticle(t,'demo',resolve);
  assert.equal(article.image,url);assert.equal(article.author.avatar,url);
  assert.equal(article.contentEn.sections[0].bodyBlocks?.[0].kind,'image');
  assert.equal((article.contentEn.sections[0].bodyBlocks?.[0] as {src:string}).src,url);
  assert.equal(t.cover,media);assert.equal(editorialChecks(t,'en',resolve).find(c=>c.label==='تصویر شاخص و متن جایگزین')?.ok,true);
  assert.equal(localImage(url),'');
  assert.equal(previewImage(url,'http://localhost:14001'),url);
  assert.equal(previewImage(url,'http://localhost:3001'),'');
  assert.equal(previewImage('blob:http://localhost:14001/not-a-uuid','http://localhost:14001'),'');
  assert.equal(previewImage('data:image/svg+xml,bad','http://localhost:14001'),'');
});

test('one-use images stay out of library and removal preserves their article reference', async()=>{
  const {visibleMedia,setReusableMedia,bundledMedia}=await import('../src/admin/journal/mediaLibrary');
  const source=[
    {ref:'media:one-use',name:'Single.webp',bytes:100,group:'imported',url:'blob:single',reusable:false},
    {ref:'media:shared',name:'Shared.webp',bytes:200,group:'imported',url:'blob:shared',reusable:true}
  ];
  assert.ok(!visibleMedia(source,new Set()).some(a=>a.ref==='media:one-use'));
  assert.ok(visibleMedia(source,new Set()).some(a=>a.ref==='media:shared'));
  const promoted=setReusableMedia(source,'media:one-use',true);
  assert.ok(visibleMedia(promoted,new Set()).some(a=>a.ref==='media:one-use'));
  const removed=setReusableMedia(promoted,'media:shared',false);
  assert.ok(!visibleMedia(removed,new Set()).some(a=>a.ref==='media:shared'));
  assert.equal(removed.find(a=>a.ref==='media:shared')?.url,'blob:shared');
  assert.equal(removed.length,2);
  assert.equal(source[0].reusable,false);
  const hidden=new Set([bundledMedia[0].ref]);
  assert.ok(!visibleMedia(removed,hidden).some(a=>a.ref===bundledMedia[0].ref));
  assert.ok(visibleMedia(removed,new Set()).some(a=>a.ref===bundledMedia[0].ref));
});

test('inline images have a bounded aspect-ratio frame and preserve their caption',async()=>{
  const {createElement}=await import('react');
  const {renderToStaticMarkup}=await import('react-dom/server');
  const {EditorialBody}=await import('../src/features/journal/components/EditorialBody');
  const html=renderToStaticMarkup(createElement(EditorialBody,{blocks:[
    {id:'photo',kind:'image',src:'/assets/images/journal/killed-idea.webp',alt:'Desk',caption:'A photograph'}
  ]}));
  assert.ok(html.includes('aspect-video'));
  assert.ok(html.includes('overflow-hidden'));
  assert.ok(html.includes('h-full w-full object-cover'));
  assert.ok(html.includes('alt="Desk"'));
  assert.ok(html.includes('A photograph'));
});

test('SEO and social fields fall back independently without modifying draft content',async()=>{
  const {seoDisplay}=await import('../src/admin/journal/seoReview');
  const t=blankTranslation();t.title='Article title';t.excerpt='Summary';t.cover='/assets/images/journal/killed-idea.webp';t.coverAlt='Cover';
  assert.deepEqual(seoDisplay(t),{title:'Article title',description:'Summary',socialTitle:'Article title',socialDescription:'Summary',socialImage:t.cover,socialImageAlt:'Cover'});
  t.seoTitle='Search title';t.socialTitle='Share title';t.socialImage='media:sample';t.socialImageAlt='Share image';
  assert.equal(seoDisplay(t).title,'Search title');assert.equal(seoDisplay(t).socialTitle,'Share title');
  assert.equal(seoDisplay(t).socialImageAlt,'Share image');
  assert.equal(t.title,'Article title');
});
test('projected language alternates include only valid published translations with their actual slugs',async()=>{
  const {projectedAlternates,articlePath}=await import('../src/admin/journal/seoReview');
  const en={...blankTranslation(),slug:'english-article'};
  const fa={...blankTranslation(),slug:'مقاله-فارسی',status:'draft' as const};
  const articles=[{id:'group',translations:{en,fa}}];
  assert.deepEqual(projectedAlternates(en,'en','group',articles),[{locale:'en',path:'/en/journal/english-article'},{locale:'x-default',path:'/en/journal/english-article'}]);
  const both=[{id:'group',translations:{en:{...en,status:'published' as const},fa:{...fa,status:'published' as const}}}];
  const path=articlePath('fa',fa.slug);
  assert.ok(path.includes(encodeURIComponent(fa.slug)));
  assert.deepEqual(projectedAlternates(fa,'fa','group',both),[{locale:'fa',path},{locale:'en',path:'/en/journal/english-article'},{locale:'x-default',path:'/en/journal/english-article'}]);
  assert.deepEqual(projectedAlternates({...en,slug:'bad/slug'},'en','group',both),[]);
  assert.deepEqual(projectedAlternates(en,'en','group',[...both,{id:'collision',translations:{en}}]),[]);
});
test('link audit distinguishes mock drafts, known routes, external links and self links',async()=>{
  const {auditLinks,linkTargets}=await import('../src/admin/journal/seoReview');
  const t={...blankTranslation(),title:'Self',slug:'self'};
  const article={...blankTranslation(),title:'Ready',slug:'ready',status:'published' as const};
  const pending={...blankTranslation(),title:'Pending',slug:'pending'};
  const articles=[{id:'a',translations:{en:t}},{id:'b',translations:{en:article}},{id:'c',translations:{en:pending}}];
  t.sections=[{...blankSection(),flow:[{id:'p',kind:'paragraph',runs:[
    {text:'Service',href:'/en/departments/seo-analytics'},{text:'Draft',href:'/en/journal/pending'},
    {text:'Unknown',href:'/en/journal/missing'},{text:'Self',href:'/en/journal/self'},
    {text:'French? No, Persian',href:'/fa/services'},{text:'External',href:'https://example.com/'},
    {text:'Unsafe',href:'javascript:alert(1)'},{text:'Ready',href:'/en/journal/ready'}
  ]}]}];
  assert.deepEqual(auditLinks(t,'en','a',articles).map(l=>l.status),['known','draft','unknown','self','cross-language','external','unsafe','known']);
  const targets=linkTargets(articles,'en','a').map(t=>t.href);
  assert.ok(targets.includes('/en/journal/ready'));
  assert.ok(!targets.includes('/en/journal/pending'));
  assert.ok(!targets.includes('/en/journal/self'));
});
test('publication review blocks incomplete and duplicate slugs, not advisory SEO suggestions',async()=>{
  const {publicationReview}=await import('../src/admin/journal/seoReview');
  const t=blankTranslation();
  assert.ok(publicationReview(t,'en','new',[]).some(i=>i.required&&!i.ok));
  t.title='New article';t.slug='new-article';t.excerpt='Summary';t.lead='Lead';t.cover='/assets/images/journal/killed-idea.webp';t.author='Author';t.date='2026-12-15';
  t.sections=[{...blankSection(),paragraphs:'Content'}];
  const review=publicationReview(t,'en','new',[]);
  assert.ok(review.every(i=>!i.required||i.ok));
  assert.ok(review.some(i=>!i.required&&!i.ok));
  assert.ok(publicationReview(t,'en','new',[{id:'other',translations:{en:t}}]).some(i=>i.required&&!i.ok));
});

test('author avatar renders selected source or initials for empty source without changing frame',async()=>{
  const {createElement}=await import('react');
  const {renderToStaticMarkup}=await import('react-dom/server');
  const {AuthorAvatar}=await import('../src/features/journal/components/AuthorAvatar');
  const html=renderToStaticMarkup(createElement(AuthorAvatar,{src:'',name:'Sina',className:'w-12 h-12 rounded-full'}));
  assert.ok(html.includes('w-12 h-12 rounded-full'));
  assert.ok(html.includes('<svg'));
  assert.ok(html.includes('>S</text>'));
  assert.ok(!html.includes('<img'));
  const selected=renderToStaticMarkup(createElement(AuthorAvatar,{src:'/assets/images/team/sina.webp',name:'Sina'}));
  assert.ok(selected.includes('src="/assets/images/team/sina.webp"'));
  const temporary=renderToStaticMarkup(createElement(AuthorAvatar,{src:'blob:http://localhost:14001/12345678-1234-1234-1234-123456789abc',name:'Sina'}));
  assert.ok(temporary.includes('src="blob:http://localhost:14001/'));
});
