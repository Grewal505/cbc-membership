import { todayIST } from "@/lib/status";
import { BOOKING_WHATSAPP } from "@/lib/contact";

export type OfferView = {
    id: string;
    partner: string;
    title: string;
    description: string | null;
    terms: string | null;
    expires_on: string | null;
};

export type EventView = {
    id: string;
    title: string;
    description: string | null;
    event_date: string;
    start_time: string | null;
    venue: string | null;
};

function utc(iso: string) {
    return new Date(iso + "T00:00:00Z");
}

function fmtDate(iso: string) {
    return utc(iso).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

function fmtTime(t: string) {
    const [h, m] = t.split(":").map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

function daysUntil(iso: string) {
    return Math.round((utc(iso).getTime() - utc(todayIST()).getTime()) / 86_400_000);
}

function initials(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).slice(0, 2);
}

function bookingLink(ev: EventView, memberName: string, membershipId: string) {
    const when =
        fmtDate(ev.event_date) + (ev.start_time ? ` at ${fmtTime(ev.start_time)}` : "");
    const text =
        `Hi CBC! I'd like to book my spot for ${ev.title} on ${when}.\n` +
        `Name: ${memberName}\n` +
        `Member ID: ${membershipId}`;
    return `https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

function OfferHead({ o, expandable }: { o: OfferView; expandable: boolean }) {
    return (
        <>
      <span className="cbc-mono" aria-hidden="true">
        {initials(o.partner)}
      </span>
            <span className="cbc-deal-text">
        <span className="cbc-offer-partner">{o.partner}</span>
        <span className="cbc-offer-title">{o.title}</span>
                {expandable && <span className="cbc-deal-toggle">details</span>}
      </span>
        </>
    );
}

function EventHead({ ev, expandable }: { ev: EventView; expandable: boolean }) {
    const days = daysUntil(ev.event_date);
    const when = days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;

    return (
        <>
      <span className="cbc-event-date" aria-hidden="true">
        <span className="cbc-event-day">{utc(ev.event_date).getUTCDate()}</span>
        <span className="cbc-event-mon">
          {utc(ev.event_date)
              .toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })
              .toUpperCase()}
        </span>
      </span>
            <span className="cbc-deal-text">
        <span className="cbc-event-title">{ev.title}</span>
        <span className="cbc-offer-valid">
          {fmtDate(ev.event_date)}
            {ev.start_time ? ` · ${fmtTime(ev.start_time)}` : ""} · {when}
        </span>
                {ev.venue && <span className="cbc-offer-valid">{ev.venue}</span>}
                {expandable && <span className="cbc-deal-toggle">details</span>}
      </span>
        </>
    );
}

export default function Offers({
                                   offers,
                                   events,
                                   active,
                                   memberName,
                                   membershipId,
                               }: {
    offers: OfferView[];
    events: EventView[];
    active: boolean;
    memberName: string;
    membershipId: string;
}) {
    if (!active) {
        return (
            <p className="cbc-sec cbc-sec-note">
                Member offers are available while your membership is active.
            </p>
        );
    }
    if (offers.length === 0 && events.length === 0) return null;

    return (
        <>
            {offers.length > 0 && (
                <section className="cbc-sec" aria-label="Member offers">
                    <h2 className="cbc-sec-title">
                        <b>$</b> offers
                    </h2>
                    <ul className="cbc-offer-list">
                        {offers.map((o) => {
                            const expandable = !!(o.description || o.terms || o.expires_on);
                            return (
                                <li key={o.id} className="cbc-offer cbc-deal">
                                    {expandable ? (
                                        <details>
                                            <summary className="cbc-deal-sum">
                                                <OfferHead o={o} expandable />
                                            </summary>
                                            <div className="cbc-deal-body">
                                                {o.description && (
                                                    <p className="cbc-offer-desc">{o.description}</p>
                                                )}
                                                {o.terms && (
                                                    <p className="cbc-offer-terms">Terms: {o.terms}</p>
                                                )}
                                                {o.expires_on && (
                                                    <p className="cbc-offer-valid">
                                                        valid until {fmtDate(o.expires_on)}
                                                    </p>
                                                )}
                                            </div>
                                        </details>
                                    ) : (
                                        <div className="cbc-deal-sum">
                                            <OfferHead o={o} expandable={false} />
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                    <p className="cbc-sec-note">
                        Show this page and your ID to the partner before you order. They
                        may ask for ID.
                    </p>
                </section>
            )}

            {events.length > 0 && (
                <section className="cbc-sec" aria-label="Upcoming events">
                    <h2 className="cbc-sec-title">
                        <b>$</b> upcoming
                    </h2>
                    <ul className="cbc-offer-list">
                        {events.map((ev) => {
                            const expandable = !!ev.description;
                            return (
                                <li key={ev.id} className="cbc-offer cbc-deal">
                                    {expandable ? (
                                        <details>
                                            <summary className="cbc-deal-sum">
                                                <EventHead ev={ev} expandable />
                                            </summary>
                                            <div className="cbc-deal-body">
                                                <p className="cbc-offer-desc">{ev.description}</p>
                                            </div>
                                        </details>
                                    ) : (
                                        <div className="cbc-deal-sum">
                                            <EventHead ev={ev} expandable={false} />
                                        </div>
                                    )}
                                    <a
                                        className="cbc-book"
                                        href={bookingLink(ev, memberName, membershipId)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Book your spot
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                    <p className="cbc-sec-note">
                        Booking opens WhatsApp with a message ready to send to CBC.
                    </p>
                </section>
            )}
        </>
    );
}