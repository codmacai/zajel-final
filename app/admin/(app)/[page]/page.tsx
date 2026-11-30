import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { requireAdmin } from '@/lib/cms/auth';
import { allStatuses, customNames, hiddenPageIds } from '@/lib/cms/admin';
import { canHide } from '@/lib/cms/visibility';
import PageSwitch from '@/components/cms/admin/PageSwitch';
import { findPage } from '@/lib/cms/registry';
import SectionList from '@/components/cms/admin/SectionList';
import RenameButton from '@/components/cms/admin/RenameButton';

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findPage((await params).page)?.label ?? 'Page' };
}

export default async function PageSections({ params }: Props) {
  const { page: pageId } = await params;
  const page = findPage(pageId);
  const [, all, hidden, names] = await Promise.all([requireAdmin(`/admin/${pageId}`), allStatuses(), hiddenPageIds(), customNames()]);
  if (!page) notFound();
  const label = names.pages[page.id] ?? page.label;
  const statuses = all.filter((s) => s.page.id === page.id);
  const missing = statuses.reduce((n, s) => n + s.missingArabic, 0);

  return (
    <>
      <div className="c-head">
        <div>
          <div className="c-title-row">
            <h1 className="c-title">{label}</h1>
            <RenameButton page={page.id} label={label} originalLabel={page.label} />
          </div>
          <p className="c-sub">
            {page.path
              ? `${statuses.length} sections, in the order they appear on the page. Switch one off to hide it from the site.`
              : `${statuses.length} parts that appear on every page of the site.`}
          </p>
        </div>
        <div className="c-head-actions">
          {missing > 0 && <span className="c-pill warn"><i />{missing} texts need Arabic</span>}
          {page.path && (
            <a className="c-btn" href={page.path} target="_blank" rel="noopener">
              <ExternalLink aria-hidden="true" />
              View page
            </a>
          )}
        </div>
      </div>
      {canHide(page.path) && <PageSwitch key={String(hidden.includes(page.id))} pageId={page.id} label={label} enabled={!hidden.includes(page.id)} />}
      <SectionList
        pageId={page.id}
        sections={statuses.map((s) => {
          const original = page.sections.find((x) => x.id === s.section.id);
          return {
            id: s.section.id,
            key: s.key,
            label: s.section.label,
            note: s.section.note ?? '',
            originalLabel: original?.label ?? s.section.label,
            originalNote: original?.note ?? '',
            summary: s.section.note || s.summary,
            enabled: s.enabled,
            edited: s.edited,
            missingArabic: s.missingArabic,
          };
        })}
      />
    </>
  );
}
