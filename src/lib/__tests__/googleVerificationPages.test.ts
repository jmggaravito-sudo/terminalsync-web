import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const page = readFileSync('src/app/privacy/page.tsx', 'utf8');
describe('Google verification public disclosures', () => {
  it('identifies the OAuth brand and read-only Gmail scope', () => {
    expect(page).toContain('Terminal Sync (also written TerminalSync or TS)');
    expect(page).toContain('https://www.googleapis.com/auth/gmail.readonly');
    expect(page).toContain('drive.file');
  });
  it('discloses context processing, revocation and provider limitations honestly', () => {
    for (const value of ['Cloudflare', 'Z.ai', 'Provider requirements', 'does not automatically erase', 'not included in AI prompts']) expect(page).toContain(value);
    expect(page).not.toContain('data brokers, or third-party AI');
    expect(page).toContain('before it is eligible to receive Google user data');
    expect(page).not.toContain('do not guarantee');
  });
  it('keeps Gmail disclosures in both localized policies', () => {
    const localized = readFileSync('src/app/[lang]/legal/privacy/page.tsx', 'utf8');
    expect(localized).toContain('Gmail: acceso opcional de solo lectura');
    expect(localized).toContain('Gmail: optional read-only access');
  });
  it('makes product purpose and matching name visible in the homepage, without promising Gmail', () => {
    const hero = readFileSync('src/components/landing/Hero.tsx', 'utf8');
    expect(hero).toContain('Terminal Sync (TerminalSync or TS)');
    // Candado CASA: gmail.readonly no se pide hoy en el OAuth (solo se divulga en la política).
    // Mientras no esté en producción, el marketing no puede prometer Gmail. Cuando se pague CASA
    // y se agregue el scope, la promesa vuelve en el mismo PR que actualiza este test.
    expect(hero).not.toContain('Gmail');
  });
});

describe('active standalone homepage', () => {
  it('shows the approved product purpose between the section title and connector cards, without promising Gmail', () => {
    const html = readFileSync('public/landing-b/index.html', 'utf8');
    const section = html.split('id="integraciones"')[1].split('</section>')[0];
    const purpose = 'TS organiza tus documentos y datos en espacios de trabajo con IA. Conecta tus servicios con permisos mínimos y elige qué usar como contexto.';
    expect(section).toContain(purpose);
    expect(section.indexOf(purpose)).toBeGreaterThan(section.indexOf('</h2>'));
    expect(section.indexOf(purpose)).toBeLessThan(section.indexOf('class="stack-cards"'));
    expect(readFileSync('public/landing-b/i18n.js', 'utf8')).toContain('TS organizes your documents and data in AI workspaces.');
    expect(html).not.toMatch(/gmail/i);
  });
});
