// ============================================================
// Écrire quelque chose tout entier dans une adresse : un cas, un patient, une réponse.
// Commun au skiascope (skiascopie-calculs.js) et à l'examen de vue. Calculs seuls, contrôlés par tester-lien.js.
// Des lettres minuscules et des chiffres seulement, cinq bits par signe : aucune messagerie ne coupe ni ne transforme ça.
// Les trois premiers octets sont une empreinte du reste : elle le brouille (rien ne se lit dans l'adresse) et montre un lien abîmé.
// Des liens circulent déjà : rien ici ne doit changer de sens. Une nouveauté s'écrit dans le format de chaque outil, avec un numéro de version.
// ============================================================
const Ecriture = {
  SIGNES: "abcdefghijkmnpqrstuvwxyz23456789",
  numero: (r = Math.random) => 1 + Math.floor(r() * 0xfffffe), // sur 24 bits, pour ranger une réponse avec son cas
  // Une file de bits, dans un sens puis dans l'autre. Une valeur qui ne tient pas, ou qui n'existe pas, lève une erreur.
  ecrivain() {
    const b = [];
    return {
      b,
      n(v, t) {
        if (!Number.isInteger(v) || v < 0 || v >= 2 ** t) throw new Error("valeur hors du lien : " + v);
        for (let i = t - 1; i >= 0; i--) b.push(Math.floor(v / 2 ** i) % 2);
      },
      texte(m, max, t) {
        const o = [...new TextEncoder().encode(Ecriture.couper(m, max))];
        this.n(o.length, t);
        o.forEach((x) => this.n(x, 8));
      },
    };
  },
  lecteur(b) {
    let i = 0;
    return {
      n(t) {
        if (i + t > b.length) throw new Error("trop court");
        let v = 0;
        while (t--) v = v * 2 + b[i++];
        return v;
      },
      un(l, t) {
        const v = this.n(t);
        if (v >= l.length) throw new Error("inconnu");
        return l[v];
      },
      texte(max, t) {
        const o = Array.from({ length: this.n(t) }, () => this.n(8));
        return Ecriture.couper(new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(o)), max);
      },
    };
  },
  rang(l, v) {
    const i = l.indexOf(v);
    if (i < 0) throw new Error("inconnu : " + v);
    return i;
  },
  couper: (m, max) =>
    [...String(m || "").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]+/g, " ").replace(/ {2,}/g, " ").trim()].slice(0, max)
      .join("").trim(), // ni saut de ligne, ni signe invisible, ni demi-émoji
  // Un jour, en nombre de jours depuis le 1er janvier 2026.
  jour: (d = new Date()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5),
  date: (n) => new Date(2026, 0, 1 + n, 12),
  // ---------- Le brouillage et l'empreinte ----------
  empreinte(o) {
    let h = 0x811c9dc5;
    for (const x of o) h = Math.imul(h ^ x, 0x01000193) >>> 0;
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d) >>> 0;
    h ^= h >>> 12;
    return h & 0xffffff;
  },
  brouiller(o, g) {
    return o.map((x) => {
      g = Math.imul(g ^ g >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 | 0;
      const t = Math.imul(g ^ g >>> 7, 61 | g);
      return x ^ (t ^ t >>> 14) & 255;
    });
  },
  // Des bits aux signes de l'adresse.
  fermer(b) {
    const o = [];
    for (let i = 0; i < b.length; i += 8) o.push(Array.from({ length: 8 }, (_, k) => b[i + k] || 0).reduce((v, x) => v * 2 + x, 0));
    const h = Ecriture.empreinte(o),
      tout = [h >>> 16, h >>> 8 & 255, h & 255, ...Ecriture.brouiller(o, h)].flatMap((x) => Array.from({ length: 8 }, (_, k) => x >> 7 - k & 1));
    let m = "";
    for (let i = 0; i < tout.length; i += 5) m += Ecriture.SIGNES[Array.from({ length: 5 }, (_, k) => tout[i + k] || 0).reduce((v, x) => v * 2 + x, 0)];
    return m;
  },
  // Des signes aux bits, ou null si l'adresse est abîmée.
  ouvrir(m) {
    const b = [], o = [];
    for (const s of m) {
      const v = Ecriture.SIGNES.indexOf(s);
      if (v < 0) return null;
      for (let k = 4; k >= 0; k--) b.push(v >> k & 1);
    }
    for (let i = 0; i + 8 <= b.length; i += 8) o.push(b.slice(i, i + 8).reduce((v, x) => v * 2 + x, 0));
    if (o.length < 5 || b.slice(o.length * 8).some((x) => x)) return null;
    const h = o[0] * 65536 + o[1] * 256 + o[2], c = Ecriture.brouiller(o.slice(3), h);
    return Ecriture.empreinte(c) === h ? c.flatMap((x) => Array.from({ length: 8 }, (_, k) => x >> 7 - k & 1)) : null;
  },
};

if (typeof module !== "undefined") module.exports = Ecriture;
