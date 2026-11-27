<script setup>
import { ref } from 'vue'
import PageTabs from '../../components/PageTabs.vue'
import GlassField from '../../components/GlassField.vue'
import GlassInput from '../../components/GlassInput.vue'
import BrandText from '../../components/BrandText.vue'

const programs = [
  { id: 'challenge', label: 'Challenge', color: '#ED1C24', count: 15, dot: true },
  { id: 'explore', label: 'Explore', color: '#00A651', count: 6, dot: false },
  { id: 'future8', label: 'Future 8+', color: '#5CD4C2', count: 7, dot: true },
]

const tab = ref('teams')
const board = ref('jury')
const compactTab = ref('gesamt')
const roomsTab = ref('activities')
const program = ref('challenge')
const filters = ref(new Set(['challenge', 'explore']))
const onlyOpen = ref(false)
const answer = ref(null)
const teamName = ref('Robo Rangers')
const zip = ref('')
const dark = ref(document.documentElement.getAttribute('data-theme') === 'dark')

function toggleFilter(id) {
  const next = new Set(filters.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  filters.value = next
}

function toggleTheme() {
  dark.value = !dark.value
  document.documentElement.setAttribute('data-theme', dark.value ? 'dark' : 'light')
}
</script>

<template>
  <nav class="story-chrome" aria-label="Story">
    <a href="/">Stories</a>
    <span class="story-chrome__sep" aria-hidden="true">/</span>
    <span class="story-chrome__current">Elemente</span>
  </nav>

  <div class="page">
    <header class="hero">
      <h1>Elemente</h1>
      <p>
        Alles aus Glass außer Buttons (die stehen unter <a href="/stories/buttons.html">Buttons</a>).
        Komponenten laufen echt, CSS-Bausteine zeigen ihr Markup. Neben jedem Baustein steht, woher er kommt.
      </p>
      <button type="button" class="glass-btn-secondary" @click="toggleTheme">
        <i class="bi" :class="dark ? 'bi-sun' : 'bi-moon'" aria-hidden="true" />
        {{ dark ? 'Hell' : 'Dunkel' }}
      </button>
    </header>

    <nav class="toc">
      <a href="#tabs">Seiten-Tabs</a>
      <a href="#filter-chips">Filter-Chips</a>
      <a href="#segment">Ja/Nein</a>
      <a href="#fields">Felder</a>
      <a href="#cards">Karten</a>
      <a href="#rows">Zeilen und Listen</a>
      <a href="#settings">Settings</a>
      <a href="#alerts">Alerts</a>
      <a href="#modal">Modal und Dropdown</a>
      <a href="#dropzone">Drag and drop</a>
      <a href="#brand">Marke</a>
    </nav>

    <section id="tabs" class="section">
      <h2>Seiten-Tabs <code>PageTabs</code></h2>
      <p>Dritte Navigationsebene innerhalb einer Seite, immer mittig über dem Inhalt, den sie umschaltet. Die Linse springt zum gewählten Tab. <code>@hands-on/glass/page-tabs</code>, CSS in <code>page-tabs.css</code>.</p>
      <div class="grid">
        <article class="card span-2">
          <h3>Standard — mittig, so breit wie die Tabs</h3>
          <PageTabs
            aria-label="Beispiel"
            :tabs="[
              { id: 'teams', label: 'Teams', icon: 'bi-people' },
              { id: 'rooms', label: 'Räume', icon: 'bi-door-open' },
              { id: 'volunteers', label: 'Helfer:innen', icon: 'bi-person-heart' },
            ]"
            v-model="tab"
          />
        </article>
        <article class="card span-2">
          <h3><code>fill</code> — volle Breite, gleich breite Tabs</h3>
          <PageTabs
            fill
            aria-label="Tabelle"
            :tabs="[
              { id: 'spiel', label: 'Spiel' },
              { id: 'jury', label: 'Jury-Bewertungen' },
              { id: 'awards', label: 'Auszeichnungen' },
            ]"
            v-model="board"
          />
          <p class="meta">FLOW: SCORE-Auswertung.</p>
        </article>
        <article class="card">
          <h3><code>compact</code></h3>
          <PageTabs
            compact
            aria-label="Ergebnisse"
            :tabs="[
              { id: 'gesamt', label: 'Gesamtergebnis' },
              { id: 'spiel', label: 'Spiel' },
            ]"
            v-model="compactTab"
          />
        </article>
        <article class="card">
          <h3>Mit Warnpunkt <code>dot</code></h3>
          <PageTabs
            fill
            compact
            aria-label="Zuordnen"
            :tabs="[
              { id: 'activities', label: 'Aktivitäten', dot: true, dotTitle: 'Noch nicht alle Aktivitäten zugeordnet' },
              { id: 'teams', label: 'Teams' },
            ]"
            v-model="roomsTab"
          />
          <p class="meta">FLOW: Räume. Mit <code>iconSrc</code> auch Logos, z. B. Teams → Reihenfolge.</p>
        </article>
      </div>
    </section>

    <section id="filter-chips" class="section">
      <h2>Filter-Chips <code>.glass-filter-chip</code></h2>
      <p>Filter ein- und ausschalten oder eine Option wählen (Programm, Status). Mit Logo oder Icon, Anzahl und rotem Punkt für „braucht Aufmerksamkeit“. <code>content.css</code>. Faustregel: Filtert es eine Liste, ist es ein Chip; schaltet es den ganzen Inhalt darunter um, sind es Seiten-Tabs.</p>
      <div class="grid">
        <article class="card span-2">
          <h3>Mehrfach — Filter</h3>
          <div class="row">
            <button
              v-for="p in programs"
              :key="p.id"
              type="button"
              class="glass-filter-chip"
              :class="{ 'glass-filter-chip--active': filters.has(p.id) }"
              :aria-pressed="filters.has(p.id)"
              @click="toggleFilter(p.id)"
            >
              <span class="glass-filter-chip__logo program-dot" :style="{ background: p.color }" />
              <span class="glass-filter-chip__label">{{ p.label }} <span class="glass-filter-chip__count">({{ p.count }})</span></span>
              <span v-if="p.dot" class="glass-filter-chip__dot" title="Braucht Aufmerksamkeit" />
            </button>
            <button
              type="button"
              class="glass-filter-chip"
              :class="{ 'glass-filter-chip--active': onlyOpen }"
              :aria-pressed="onlyOpen"
              @click="onlyOpen = !onlyOpen"
            >
              <i class="bi bi-exclamation-circle glass-filter-chip__icon" aria-hidden="true" />
              <span class="glass-filter-chip__label">Antworten unvollständig</span>
            </button>
          </div>
          <p class="meta">FLOW: Helfer:innen, Teamdaten, Cockpit, Expertenparameter, Plan-Vorschau.</p>
        </article>
        <article class="card span-2">
          <h3>Einfach — eine Option</h3>
          <div class="row">
            <button
              v-for="p in programs"
              :key="p.id"
              type="button"
              class="glass-filter-chip"
              :class="{ 'glass-filter-chip--active': program === p.id }"
              :aria-pressed="program === p.id"
              @click="program = p.id"
            >
              <span class="glass-filter-chip__logo program-dot" :style="{ background: p.color }" />
              <span class="glass-filter-chip__label">{{ p.label }}</span>
              <span v-if="p.dot" class="glass-filter-chip__dot" />
            </button>
          </div>
          <p class="meta">FLOW: Plan-Vorschau Matchplan.</p>
        </article>
      </div>
    </section>

    <section id="segment" class="section">
      <h2>Ja/Nein-Umschalter <code>.glass-segment</code></h2>
      <p>Einen Wert wählen, keine Navigation. <code>segment.css</code>.</p>
      <div class="grid">
        <article class="card">
          <h3>Drei Zustände</h3>
          <div class="glass-segment" role="group" aria-label="Fotoerlaubnis">
            <button type="button" class="glass-segment__btn" :class="{ 'glass-segment__btn--active': answer === null }" @click="answer = null">?</button>
            <button type="button" class="glass-segment__btn" :class="{ 'glass-segment__btn--active': answer === true }" @click="answer = true">Ja</button>
            <button type="button" class="glass-segment__btn" :class="{ 'glass-segment__btn--active': answer === false }" @click="answer = false">Nein</button>
          </div>
          <p class="meta">FLOW: Helfer:innenliste, Teamdaten, öffentliche Formulare.</p>
        </article>
      </div>
    </section>

    <section id="fields" class="section">
      <h2>Felder <code>GlassField</code> / <code>GlassInput</code></h2>
      <p><code>@hands-on/glass/field</code>, <code>@hands-on/glass/input</code>, CSS in <code>field.css</code>.</p>
      <div class="grid">
        <article class="card">
          <h3>Mit Label und Hinweis</h3>
          <GlassField label="Teamname" hint="So steht es auf den Urkunden.">
            <GlassInput v-model="teamName" />
          </GlassField>
        </article>
        <article class="card">
          <h3>Pflichtfeld mit Fehler</h3>
          <GlassField label="PLZ" required :invalid="!zip" :error="zip ? '' : 'Pflichtfeld'">
            <GlassInput v-model="zip" size="lg" accent :invalid="!zip" />
          </GlassField>
        </article>
        <article class="card">
          <h3>Kompakt (Tabellen)</h3>
          <div class="glass-field-stack">
            <input class="glass-input glass-input--sm liquid-surface-control" type="date" value="2026-11-28" />
            <div class="glass-field-row">
              <input class="glass-input glass-input--sm liquid-surface-control" type="time" value="09:00" />
              <input class="glass-input glass-input--sm liquid-surface-control" type="time" value="17:00" />
            </div>
          </div>
        </article>
      </div>
    </section>

    <section id="cards" class="section">
      <h2>Karten und Flächen</h2>
      <p><code>content.css</code>.</p>
      <div class="grid">
        <article class="card">
          <h3><code>.glass-card.liquid-surface-inner</code></h3>
          <div class="glass-card liquid-surface-inner">
            <div class="glass-card__title">Kartentitel</div>
            <div class="glass-card__heading">Zwischenüberschrift</div>
            <p class="demo-text">Inhaltskarte im Hauptbereich.</p>
          </div>
        </article>
        <article class="card">
          <h3><code>.glass-stack-card</code></h3>
          <div class="glass-stack-card">
            <strong>Raum 1.02</strong>
            <span class="demo-text">Mehrzeilige Karte, z. B. Räume</span>
          </div>
          <div class="glass-stack-card glass-stack-card--dashed demo-gap">
            <span class="demo-text"><code>--dashed</code>: inaktiv / neu anlegen</span>
          </div>
        </article>
        <article class="card">
          <h3><code>.glass-surface</code></h3>
          <div class="glass-surface">
            <span class="demo-text">Flache Glasfläche</span>
          </div>
        </article>
        <article class="card">
          <h3><code>.glass-chip</code> (Info-Kachel)</h3>
          <div class="glass-chip liquid-surface-inner">
            <div class="glass-chip__label">Slug</div>
            <span class="glass-chip__badge">ebene-chur</span>
          </div>
        </article>
      </div>
    </section>

    <section id="rows" class="section">
      <h2>Zeilen und Listen</h2>
      <p><code>content.css</code>.</p>
      <div class="grid">
        <article class="card">
          <h3><code>.glass-row-item</code></h3>
          <div class="glass-row-item glass-row-item--interactive">Anna Beispiel</div>
          <div class="glass-row-item demo-gap">Ben Muster</div>
        </article>
        <article class="card">
          <h3><code>.glass-list</code></h3>
          <div class="glass-list glass-surface demo-list">
            <div class="glass-list__item">Eröffnung</div>
            <div class="glass-list__item">Robot-Game Runde 1</div>
            <div class="glass-list__item">Jury-Runde 1</div>
          </div>
        </article>
        <article class="card">
          <h3><code>.glass-table-row--*</code></h3>
          <table class="demo-table">
            <tbody>
              <tr class="glass-table-row--hover"><td>Normal (Hover)</td></tr>
              <tr class="glass-table-row--warning"><td>Warnung</td></tr>
              <tr class="glass-table-row--muted"><td>Gedämpft</td></tr>
            </tbody>
          </table>
        </article>
      </div>
    </section>

    <section id="settings" class="section">
      <h2>Settings</h2>
      <p><code>content.css</code>.</p>
      <div class="grid">
        <article class="card span-2">
          <div class="glass-panel-header">
            <strong>Panel-Kopf <code>.glass-panel-header</code></strong>
            <button type="button" class="glass-btn-secondary">Aktion</button>
          </div>
          <div class="glass-settings-block">
            <div class="glass-settings-row">
              <span class="glass-settings-label">Dateneingabe durch Coaches</span>
              <input class="glass-input glass-input--sm liquid-surface-control" type="date" value="2026-11-20" />
            </div>
            <p class="glass-settings-hint">
              Hinweis <code>.glass-settings-hint</code> mit
              <a href="#settings" class="glass-settings-hint-link">Link</a>.
            </p>
          </div>
        </article>
      </div>
    </section>

    <section id="alerts" class="section">
      <h2>Alerts</h2>
      <p><code>content.css</code>.</p>
      <div class="grid">
        <article class="card">
          <h3><code>.glass-alert-warning</code></h3>
          <div class="glass-alert-warning">Die Anzahl Teams im Ablauf passt nicht zu den Zahlen aus der Anmeldung.</div>
        </article>
        <article class="card">
          <h3><code>.glass-alert-error</code></h3>
          <div class="glass-alert-error">Speichern fehlgeschlagen</div>
        </article>
      </div>
    </section>

    <section id="modal" class="section">
      <h2>Modal und Dropdown</h2>
      <p><code>content.css</code>. Hier ohne Overlay gezeigt; im Einsatz liegt das Modal auf <code>.glass-scrim</code>.</p>
      <div class="grid">
        <article class="card span-2">
          <h3><code>.glass-scrim</code> + <code>.glass-modal</code></h3>
          <div class="glass-scrim demo-scrim">
            <div class="glass-modal">
              <div class="glass-modal-header"><strong>Kopf <code>.glass-modal-header</code></strong></div>
              <p class="demo-text">Inhalt des Modals.</p>
              <div class="glass-modal-footer demo-footer">
                <button type="button" class="glass-btn-secondary">Abbrechen</button>
                <button type="button" class="glass-btn-accent">Übernehmen</button>
              </div>
            </div>
          </div>
        </article>
        <article class="card">
          <h3><code>.glass-dropdown</code></h3>
          <div class="glass-dropdown demo-dropdown">
            <div class="glass-list__item">Bearbeiten</div>
            <div class="glass-list__item">Duplizieren</div>
            <div class="glass-list__item">Löschen</div>
          </div>
        </article>
      </div>
    </section>

    <section id="dropzone" class="section">
      <h2>Drag and drop</h2>
      <p><code>content.css</code>. <code>--dragging</code> während gezogen wird, <code>--active</code> über der Zone.</p>
      <div class="grid">
        <article class="card">
          <h3><code>.glass-dropzone</code> leer</h3>
          <div class="glass-dropzone">
            <div class="glass-dropzone__empty">
              <i class="bi bi-box-arrow-in-down glass-dropzone__empty-icon" aria-hidden="true" />
              <span class="glass-dropzone__empty-text">Aktivitäten hierher ziehen</span>
            </div>
          </div>
        </article>
        <article class="card">
          <h3>mit <code>.glass-program-pill</code></h3>
          <div class="glass-dropzone glass-dropzone--active">
            <div class="glass-dropzone__list">
              <span
                v-for="p in programs"
                :key="p.id"
                class="glass-program-pill glass-program-pill--interactive demo-pill"
                :style="{ borderColor: p.color }"
              >{{ p.label }}</span>
            </div>
          </div>
          <p class="meta">FLOW: Räume.</p>
        </article>
      </div>
    </section>

    <section id="brand" class="section">
      <h2>Marke <code>BrandText</code></h2>
      <p><code>@hands-on/glass/brand-text</code> schreibt <i>FIRST</i> LEGO League immer richtig.</p>
      <div class="grid">
        <article class="card span-2">
          <p class="demo-text"><BrandText text="Willkommen zur First Lego League Challenge in Chur." /></p>
        </article>
      </div>
    </section>
  </div>
</template>

<style>
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; }
body {
  min-height: 100vh;
  color: var(--color-text);
  background-color: var(--orbit-base);
  background-image: var(--orbit-glow), var(--orbit-gradient);
  background-attachment: fixed;
  font-family: var(--font-sans);
  font-size: var(--text-base);
  line-height: 1.5;
}
button { font-family: inherit; }
a { color: var(--color-accent); }
code { font-size: 0.85em; }
</style>

<style scoped>
.page { max-width: 72rem; margin: 0 auto; padding: 1.5rem 1.25rem 4rem; }
.hero {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.75rem 1.5rem;
  padding: 1.5rem 1.6rem 1.35rem;
  margin-bottom: 1.25rem;
  border-radius: var(--radius-xl);
  border: 1px solid var(--liquid-border);
  background: var(--liquid-tile-bg-strong);
  box-shadow: var(--liquid-shadow);
}
.hero h1 { width: 100%; margin: 0; font-size: var(--text-3xl); font-weight: 700; letter-spacing: -0.03em; }
.hero p { flex: 1 1 30rem; margin: 0; color: var(--color-text-muted); }
.toc { display: flex; flex-wrap: wrap; gap: 0.35rem 0.9rem; margin: 0 0 1.5rem; font-size: 0.85rem; font-weight: 600; }
.toc a { color: var(--color-text-muted); text-decoration: none; }
.toc a:hover { color: var(--color-accent); }
.section { margin-bottom: 2.25rem; scroll-margin-top: 3.5rem; }
.section h2 { margin: 0 0 0.3rem; font-size: 1.3rem; }
.section > p { margin: 0 0 0.85rem; color: var(--color-text-muted); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); gap: 0.9rem; }
.card {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  padding: 1rem 1.1rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--liquid-border-soft);
  background: var(--liquid-tile-bg-inner);
}
.card h3 { margin: 0; font-size: 0.85rem; color: var(--color-text-muted); }
.span-2 { grid-column: span 2; }
.row { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.meta { margin: 0; font-size: 0.78rem; color: var(--color-text-subtle); }
.program-dot { display: inline-block; border-radius: 999px; }
.demo-text { margin: 0; font-size: 0.875rem; }
.demo-gap { margin-top: 0.5rem; }
.demo-list { padding: 0; max-height: none; }
.demo-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
.demo-table td { padding: 0.45rem 0.6rem; border-bottom: 1px solid var(--color-border); }
.demo-scrim { display: flex; justify-content: center; padding: 1.5rem 0.5rem; border-radius: var(--radius-lg); }
.demo-footer { display: flex; justify-content: flex-end; gap: 0.5rem; }
.demo-dropdown { padding: 0.25rem 0; }
.demo-pill { font-size: 0.75rem; }
@media (max-width: 720px) {
  .span-2 { grid-column: auto; }
}
</style>
