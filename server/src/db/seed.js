/**
 * seed.js — Bootstraps the database with:
 *   1. Admin user (from env vars)
 *   2. Default Digital Independence categories/sections/items
 *
 * Usage: node server/src/db/seed.js
 * (Run from project root or server/ directory)
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'changeme';

// ── Default Data ────────────────────────────────────────────────────────────
const DEFAULT_CATEGORIES = [
  {
    icon: '🔐', title: 'Identity & Accounts', color: 'cyan',
    sections: [
      { title: 'Email', items: ['Proton Mail — replace Gmail/Outlook', 'Custom domain on ProtonMail', 'Email aliases (SimpleLogin / AnonAddy)'] },
      { title: 'Password Manager', items: ['Vaultwarden self-hosted (Bitwarden fork)', 'Migrate all passwords into Vaultwarden', 'Enable 2FA on Vaultwarden'] },
      { title: 'DNS & AdBlock', items: ['Custom DNS control (AdGuard Home / Pi-hole)', 'DNS-over-HTTPS / DNS-over-TLS enabled', 'AdGuard Home self-hosted'] },
    ],
  },
  {
    icon: '☁️', title: 'Cloud & Storage', color: 'green',
    sections: [
      { title: 'File Storage', items: ['Nextcloud self-hosted (replace Google Drive)', 'Custom branded Nextcloud UI', 'Nextcloud auto-sync on all devices'] },
      { title: 'Notes & Documents', items: ['Joplin self-hosted (replace Google Keep / Notion)', 'Joplin E2E encryption enabled'] },
      { title: 'Media', items: ['Jellyfin media server self-hosted', 'Media library fully catalogued', 'Remote Jellyfin access via reverse proxy'] },
    ],
  },
  {
    icon: '📱', title: 'Mobile Ecosystem', color: 'pink',
    sections: [
      { title: 'OS & Hardware', items: ['Custom ROM installed (GrapheneOS / CalyxOS / LineageOS)', 'Dual-phone system (daily + private)', 'Bootloader locked after ROM install'] },
      { title: 'App Store', items: ['F-Droid installed (open-source apps)', 'Aurora Store installed (anonymous Play Store)', 'Play Store dependency removed'] },
      { title: 'Play Services Alternative', items: ['MicroG installed (Play Services replacement)', 'Sandboxed Play Services (GrapheneOS)'] },
      {
        title: 'Open Source App Replacements', items: [
          'Google Maps → OSMand / Organic Maps', 'Google Chrome → Brave / Firefox',
          'Gmail → FairEmail / K-9 Mail', 'Google Calendar → Etar / Proton Calendar',
          'Google Contacts → Simple Contacts Pro', 'Google Photos → Ente Photos',
          'Google Drive → Nextcloud', 'YouTube → NewPipe / Grayjay',
          'Google Keyboard → OpenBoard / HeliBoard', 'Google Messages → Signal',
          'WhatsApp → Signal / Element (Matrix)', 'Microsoft Office → Collabora / OnlyOffice',
          'Spotify → Spotube / Funkwhale', 'Instagram → Pixelfed',
          'Twitter/X → Mastodon', 'Google Assistant → Open Assistant / local LLM',
          'Amazon Alexa → Home Assistant voice',
        ],
      },
    ],
  },
  {
    icon: '🖥️', title: 'Desktop Environment', color: 'purple',
    sections: [
      { title: 'Operating System', items: ['Linux as primary OS (Fedora / Debian / Arch)', 'Dual boot or full migration from Windows/macOS', 'Full disk encryption (LUKS)'] },
      {
        title: 'Open Source Applications', items: [
          'Microsoft Office → LibreOffice', 'Adobe Photoshop → GIMP / Krita',
          'Adobe Illustrator → Inkscape', 'Adobe Premiere → Kdenlive / DaVinci Resolve',
          'VS Code → VSCodium', 'Slack → Element / Rocket.Chat',
          'Zoom → Jitsi Meet self-hosted', 'Dropbox → Nextcloud',
          '1Password → Vaultwarden',
        ],
      },
    ],
  },
  {
    icon: '🌐', title: 'Web & Browsing', color: 'orange',
    sections: [
      { title: 'Browser', items: ['Firefox or Brave as primary browser', 'Browser hardened (about:config / extensions)', 'Canvas & WebGL fingerprinting blocked'] },
      { title: 'Search & DNS', items: ['DuckDuckGo as default search engine', 'SearXNG self-hosted search', 'Custom DNS (AdGuard Home / NextDNS)'] },
      { title: 'Extensions', items: ['uBlock Origin installed', 'Privacy Badger installed', 'ClearURLs installed', 'LocalCDN installed'] },
    ],
  },
  {
    icon: '💬', title: 'Communication', color: 'cyan',
    sections: [
      { title: 'Messaging', items: ['Signal as primary messenger', 'Matrix / Element self-hosted server', 'XMPP with OMEMO encryption'] },
      { title: 'Email', items: ['Proton Mail as primary email provider', 'Tutanota as backup encrypted email', 'Self-hosted email (Mailcow / Maddy)'] },
      { title: 'Video Calls', items: ['Jitsi Meet self-hosted', 'BigBlueButton self-hosted'] },
    ],
  },
  {
    icon: '🎬', title: 'Media Consumption', color: 'pink',
    sections: [
      { title: 'Video', items: ['Invidious self-hosted (YouTube frontend)', 'Grayjay / NewPipe for mobile YouTube', 'Jellyfin for personal movie/TV library'] },
      { title: 'Music', items: ['Funkwhale self-hosted music streaming', 'Navidrome self-hosted (Subsonic-compatible)', 'Spotube (Spotify without account)'] },
      { title: 'RSS & News', items: ['FreshRSS self-hosted RSS reader', 'Miniflux self-hosted (lightweight RSS)', 'All news sources aggregated via RSS'] },
    ],
  },
  {
    icon: '⚙️', title: 'Productivity & Tools', color: 'yellow',
    sections: [
      { title: 'Notes & Writing', items: ['Joplin (self-hosted sync) as primary notes', 'Standard Notes (E2E encrypted) as backup'] },
      { title: 'Calendar', items: ['Nextcloud Calendar (CalDAV)', 'Calendar synced across all devices'] },
      { title: 'Tasks', items: ['Vikunja self-hosted task manager', 'Tasks.org synced to Nextcloud Tasks'] },
      { title: 'Documents', items: ['OnlyOffice Docs self-hosted (collaborative)', 'Nextcloud integration with OnlyOffice'] },
    ],
  },
  {
    icon: '🏗️', title: 'Self-Hosting Infrastructure', color: 'green',
    sections: [
      { title: 'Server Setup', items: ['Home server / VPS provisioned (Debian/Ubuntu)', 'SSH hardened (key-only, no root login)', 'Fail2ban / firewall configured'] },
      { title: 'Reverse Proxy', items: ['Nginx / Caddy / Traefik installed', 'All services behind reverse proxy', 'Custom domain routing configured'] },
      { title: 'SSL / TLS', items: ["Let's Encrypt SSL on all services", 'Auto-renewal configured (certbot / Caddy)'] },
      { title: 'Monitoring', items: ['Uptime Kuma self-hosted monitoring', 'Grafana + Prometheus stack', 'Alerting configured (email/Signal)'] },
      { title: 'Containers', items: ['Docker installed and configured', 'Docker Compose for all services', 'Portainer self-hosted container management'] },
    ],
  },
  {
    icon: '🛡️', title: 'Privacy & Security', color: 'purple',
    sections: [
      { title: 'VPN', items: ['Self-hosted VPN (WireGuard / Tailscale)', 'VPN kill-switch configured', 'Mullvad / ProtonVPN as cloud fallback'] },
      { title: 'Firewall', items: ['UFW / nftables firewall enabled', 'Only required ports open', 'Intrusion detection system (Suricata/Snort)'] },
      { title: 'Disk Encryption', items: ['LUKS full disk encryption on all machines', 'VeraCrypt for portable sensitive containers', 'Secure boot configured'] },
    ],
  },
  {
    icon: '💀', title: 'Dependency Kill Tracker', color: 'pink',
    sections: [
      { title: 'Google Services', items: ['Gmail removed', 'Google Drive removed', 'Google Chrome removed', 'Google Search removed', 'Google Photos removed', 'Google Maps removed', 'YouTube (Google account) removed', 'Google account deleted'] },
      { title: 'Microsoft Services', items: ['Outlook removed', 'OneDrive removed', 'Windows OS removed', 'Microsoft Office removed', 'Microsoft account deleted'] },
      { title: 'Meta Services', items: ['Facebook account deleted', 'Instagram account deleted', 'WhatsApp removed', 'Meta account fully purged'] },
      { title: 'Amazon Services', items: ['Amazon Prime / Shopping habit broken', 'AWS dependencies replaced', 'Alexa / Echo devices removed'] },
    ],
  },
  {
    icon: '🤖', title: 'LLM Self-Host', color: 'orange',
    sections: [
      { title: 'Models', items: ['Coding model running locally (Qwen2.5-Coder / DeepSeek)', 'Uncensored general model (Llama / Mistral fine-tune)', 'Vision model running locally (LLaVA / Qwen-VL)'] },
      { title: 'Inference & UI', items: ['Ollama / llama.cpp as inference backend', 'Open WebUI as localhost interface', 'UI exposed globally via reverse proxy + auth', 'API endpoint for integrations'] },
    ],
  },
];

// ── Main ────────────────────────────────────────────────────────────────────
async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    console.log('[Seed] Starting database seed...');

    // 1. Admin user
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    const existing = await client.query('SELECT id FROM users WHERE username = $1', [ADMIN_USERNAME]);

    let userId;
    if (existing.rows.length > 0) {
      userId = existing.rows[0].id;
      // Update password hash in case it changed
      await client.query('UPDATE users SET password = $1 WHERE id = $2', [passwordHash, userId]);
      console.log(`[Seed] Admin user "${ADMIN_USERNAME}" already exists — password updated.`);
    } else {
      const userRes = await client.query(
        'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id',
        [ADMIN_USERNAME, passwordHash]
      );
      userId = userRes.rows[0].id;
      console.log(`[Seed] Created admin user "${ADMIN_USERNAME}"`);
    }

    // 2. Check if categories already seeded
    const catCount = await client.query('SELECT COUNT(*) FROM categories WHERE user_id = $1', [userId]);
    if (parseInt(catCount.rows[0].count) > 0) {
      console.log('[Seed] Categories already exist — skipping data seed.');
      await client.query('COMMIT');
      return;
    }

    // 3. Seed categories
    for (let ci = 0; ci < DEFAULT_CATEGORIES.length; ci++) {
      const cat = DEFAULT_CATEGORIES[ci];
      const catRes = await client.query(
        'INSERT INTO categories (user_id, icon, title, color, order_index) VALUES ($1,$2,$3,$4,$5) RETURNING id',
        [userId, cat.icon, cat.title, cat.color, ci]
      );
      const catId = catRes.rows[0].id;

      for (let si = 0; si < cat.sections.length; si++) {
        const sec = cat.sections[si];
        const secRes = await client.query(
          'INSERT INTO sections (category_id, title, order_index) VALUES ($1,$2,$3) RETURNING id',
          [catId, sec.title, si]
        );
        const secId = secRes.rows[0].id;

        for (let ii = 0; ii < sec.items.length; ii++) {
          await client.query(
            'INSERT INTO items (section_id, label, order_index) VALUES ($1,$2,$3)',
            [secId, sec.items[ii], ii]
          );
        }
      }
    }

    await client.query('COMMIT');
    console.log(`[Seed] ✓ Seeded ${DEFAULT_CATEGORIES.length} categories with all sections and items.`);
    console.log('[Seed] ✓ Database ready!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Seed] Error:', err.message);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
