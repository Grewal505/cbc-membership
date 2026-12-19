export type DownloadView = {
    id: string;
    title: string;
    description: string | null;
    url: string;
    button_label: string;
    made_by: string | null;
};

// Re-checks every link before it is shown, so a bad value can never become a link.
function safeUrl(raw: string) {
    try {
        const u = new URL(raw);
        return u.protocol === "https:" ? u : null;
    } catch {
        return null;
    }
}

function initials(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).slice(0, 2);
}

function Head({
                  d,
                  expandable,
              }: {
    d: Omit<DownloadView, "url">;
    expandable: boolean;
}) {    return (
        <>
      <span className="cbc-mono" aria-hidden="true">
        {initials(d.title)}
      </span>
            <span className="cbc-deal-text">
        {d.made_by && (
            <span className="cbc-offer-partner">made by {d.made_by}</span>
        )}
                <span className="cbc-event-title">{d.title}</span>
                {expandable && <span className="cbc-deal-toggle">details</span>}
      </span>
        </>
    );
}

export default function Downloads({
                                      items,
                                      active,
                                  }: {
    items: DownloadView[];
    active: boolean;
}) {
    if (!active) return null;

    const list = items.flatMap((i) => {
        const url = safeUrl(i.url);
        return url ? [{ ...i, url }] : [];
    });
    if (list.length === 0) return null;

    return (
        <section className="cbc-sec" aria-label="Downloads">
            <h2 className="cbc-sec-title">
                <b>$</b> downloads
            </h2>
            <ul className="cbc-offer-list">
                {list.map((d) => (
                    <li key={d.id} className="cbc-offer cbc-deal">
                        {d.description ? (
                            <details>
                                <summary className="cbc-deal-sum">
                                    <Head d={d} expandable />
                                </summary>
                                <div className="cbc-deal-body">
                                    <p className="cbc-offer-desc">{d.description}</p>
                                </div>
                            </details>
                        ) : (
                            <div className="cbc-deal-sum">
                                <Head d={d} expandable={false} />
                            </div>
                        )}
                        <a
                            className="cbc-book"
                            href={d.url.href}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                        >
                            {d.button_label}
                        </a>
                        <p className="cbc-dl-host">
                            opens {d.url.hostname.replace(/^www\./, "")}
                        </p>
                    </li>
                ))}
            </ul>
            <p className="cbc-sec-note">
                Downloads are made by third parties and opened on their own sites. CBC
                doesn&apos;t guarantee them, so only install or open what you trust.
                Most of these projects are student made not by any organizations, so try to support.
            </p>
        </section>
    );
}