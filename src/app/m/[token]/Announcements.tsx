export type AnnouncementView = {
    id: string;
    title: string;
    body: string;
    link_url: string | null;
    link_label: string | null;
    created_at: string;
};

// Re-checks every link before it is shown, so a bad value can never become a link.
function safeHref(raw: string | null) {
    if (!raw) return null;
    try {
        const u = new URL(raw);
        return u.protocol === "https:" ? u.href : null;
    } catch {
        return null;
    }
}

function posted(iso: string) {
    return new Date(iso).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        timeZone: "Asia/Kolkata",
    });
}

export default function Announcements({
                                          items,
                                          active,
                                      }: {
    items: AnnouncementView[];
    active: boolean;
}) {
    if (!active || items.length === 0) return null;

    return (
        <section className="cbc-sec cbc-news" aria-label="Announcements">
            <h2 className="cbc-sec-title">
                <b>$</b> announcements
            </h2>
            <ul className="cbc-offer-list">
                {items.map((a) => {
                    const href = safeHref(a.link_url);
                    return (
                        <li key={a.id} className="cbc-offer cbc-news-item">
                            <p className="cbc-offer-valid">posted {posted(a.created_at)}</p>
                            <p className="cbc-news-title">{a.title}</p>
                            <p className="cbc-offer-desc cbc-news-body">{a.body}</p>
                            {href && (
                                <a
                                    className="cbc-news-link"
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer nofollow"
                                >
                                    {a.link_label || "Open"}
                                </a>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}