import { Link } from "react-router-dom";

/**
 * German imprint page for the FixDesk frontend prototype.
 * Uses project-safe placeholder data and the shared record-style page language.
 */
export function ImpressumPage() {
  return (
    <section className="legal-page legal-page--impressum">
      <header className="legal-hero">
        <div className="legal-hero__meta">
          <span />
          <p>Legal Record</p>
        </div>

        <div className="legal-hero__title-row">
          <div>
            <h1>Impressum</h1>
            <p>
              Rechtliche Angaben für den FixDesk Frontend-Prototyp. Diese Seite
              ist bewusst als Projekt-Platzhalter formuliert und muss vor einer
              echten Veröffentlichung mit korrekten Betreiberangaben ersetzt
              werden.
            </p>
          </div>

          <Link className="button-link legal-hero__action" to="/">
            Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="legal-record-layout">
        <aside className="legal-record-sidebar" aria-label="Impressum status">
          <article className="legal-module legal-module--status">
            <h2>Record Status</h2>
            <dl>
              <dt>Modul</dt>
              <dd>Impressum</dd>

              <dt>Projekt</dt>
              <dd>FixDesk Frontend</dd>

              <dt>Status</dt>
              <dd>
                <span className="legal-chip legal-chip--warning">Placeholder</span>
              </dd>
            </dl>
          </article>

          <article className="legal-module">
            <h2>Hinweis</h2>
            <p>
              Nicht als finaler Rechtstext verwenden. Für Deployment, Hosting
              oder öffentliche Nutzung müssen reale Kontaktdaten eingetragen und
              geprüft werden.
            </p>
          </article>
        </aside>

        <div className="legal-record-main">
          <article className="legal-panel legal-panel--accent">
            <header className="legal-panel__header">
              <h2>Betreiberangaben</h2>
              <span>§5 DDG</span>
            </header>

            <dl className="legal-data-grid">
              <dt>Name</dt>
              <dd>[Vorname Nachname / Projektteam eintragen]</dd>

              <dt>Anschrift</dt>
              <dd>
                [Straße und Hausnummer eintragen]
                <br />
                [PLZ und Ort eintragen]
                <br />
                Deutschland
              </dd>
            </dl>
          </article>

          <article className="legal-panel">
            <header className="legal-panel__header">
              <h2>Kontakt</h2>
              <span>Primary Channel</span>
            </header>

            <dl className="legal-data-grid">
              <dt>E-Mail</dt>
              <dd>[E-Mail-Adresse eintragen]</dd>

              <dt>Telefon</dt>
              <dd>[Telefonnummer optional eintragen]</dd>
            </dl>
          </article>

          <article className="legal-panel legal-panel--wide">
            <header className="legal-panel__header">
              <h2>Projektkontext</h2>
              <span>Prototype Scope</span>
            </header>
            <p>
              FixDesk ist ein studentischer React-Frontend-Prototyp für ein
              internes Repair-Shop-Management-System. Die Anwendung dient der
              Darstellung von Navigation, Komponenten, Formularen, Listen,
              Detailseiten und typischen Reparatur-Workflows.
            </p>
          </article>

          <article className="legal-panel legal-panel--wide">
            <header className="legal-panel__header">
              <h2>Haftung für Inhalte</h2>
              <span>Content Notice</span>
            </header>
            <p>
              Die Inhalte wurden für den Prototyp sorgfältig erstellt. Für die
              Richtigkeit, Vollständigkeit und Aktualität wird im Rahmen dieses
              Studienprojekts jedoch keine Gewähr übernommen.
            </p>
          </article>

          <article className="legal-panel legal-panel--wide">
            <header className="legal-panel__header">
              <h2>Haftung für Links</h2>
              <span>External Links</span>
            </header>
            <p>
              Soweit externe Inhalte verlinkt werden, sind ausschließlich deren
              Betreiber verantwortlich. Vor einer Veröffentlichung müssen Links
              geprüft und bei Bedarf entfernt oder ergänzt werden.
            </p>
          </article>
        </div>
      </div>

      <div className="legal-page__actions">
        <Link className="button-link" to="/datenschutz">
          Datenschutz öffnen
        </Link>
        <Link className="button-link" to="/">
          Dashboard öffnen
        </Link>
      </div>
    </section>
  );
}
