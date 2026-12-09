// Détection des marqueurs « contenu IA » que lit Instagram (Meta) dans un fichier image/vidéo :
//  - Content Credentials (C2PA), ajoutés par Canva, Adobe, OpenAI...
//  - IPTC DigitalSourceType = trainedAlgorithmicMedia / compositeWithTrainedAlgorithmicMedia
//  - marqueur Canva « ContainsAiGeneratedContent = Yes »
// Tout est fait localement : le fichier n'est jamais envoyé.

export const SUPPORTED_EXTENSIONS = [
  "png",
  "jpg",
  "jpeg",
  "webp",
  "heic",
  "gif",
  "mp4",
  "mov",
];

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

// 1 octet = 1 caractère, pour pouvoir chercher des motifs ASCII avec des regex.
function bytesToBinaryString(bytes) {
  let out = "";
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    out += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
  }
  return out;
}

async function inflate(bytes) {
  if (typeof DecompressionStream === "undefined") return new Uint8Array();
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// Les métadonnées PNG peuvent être compressées (zTXt / iTXt) : on les décompresse.
async function pngCompressedText(bytes) {
  if (!PNG_SIGNATURE.every((b, i) => bytes[i] === b)) return "";
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const parts = [];
  let pos = 8;
  while (pos + 8 <= bytes.length) {
    const length = view.getUint32(pos);
    const type = String.fromCharCode(...bytes.subarray(pos + 4, pos + 8));
    const body = bytes.subarray(pos + 8, pos + 8 + length);
    pos += 12 + length;
    try {
      if (type === "zTXt") {
        const sep = body.indexOf(0);
        parts.push(await inflate(body.subarray(sep + 2)));
      } else if (type === "iTXt") {
        // keyword\0 flag method lang\0 translated\0 text
        let i = body.indexOf(0);
        const compressed = body[i + 1] === 1;
        i = body.indexOf(0, i + 3);
        i = body.indexOf(0, i + 1);
        if (compressed && i > 0) parts.push(await inflate(body.subarray(i + 1)));
      }
    } catch {
      // morceau illisible : on l'ignore
    }
    if (type === "IEND") break;
  }
  return parts.map(bytesToBinaryString).join("\n");
}

// Outil déclaré dans le C2PA (texte CBOR, éventuellement dans une map { name: ... }).
function readSoftwareAgent(blob) {
  const m = /softwareAgent(?:[\xa0-\xb7]dname)?/.exec(blob);
  if (!m) return null;
  const i = m.index + m[0].length;
  const head = blob.charCodeAt(i);
  let length;
  let start;
  if (head >= 0x60 && head <= 0x77) {
    length = head - 0x60;
    start = i + 1;
  } else if (head === 0x78) {
    length = blob.charCodeAt(i + 1);
    start = i + 2;
  } else {
    return null;
  }
  const raw = blob.slice(start, start + length);
  try {
    return decodeURIComponent(escape(raw)); // binaire -> UTF-8
  } catch {
    return raw;
  }
}

export async function analyzeBytes(bytes) {
  const blob = bytesToBinaryString(bytes) + (await pngCompressedText(bytes));
  const reasons = [];

  if (/jumdc2pa|c2pa\.claim|c2pa\.signature/.test(blob)) {
    const agent = readSoftwareAgent(blob);
    reasons.push({
      kind: "c2pa",
      label: "Content Credentials (C2PA)",
      detail: agent ? `Outil déclaré : ${agent}` : null,
    });
  }

  const types = new Set(
    [...blob.matchAll(/\w*trainedAlgorithmicMedia/gi)].map((m) => m[0]),
  );
  for (const t of types) {
    reasons.push({
      kind: "iptc",
      label: `IPTC DigitalSourceType = ${t}`,
      detail: t.toLowerCase().startsWith("composite")
        ? "Image composée contenant un élément généré par IA"
        : "Image entièrement générée par IA",
    });
  }

  if (/ContainsAiGeneratedContent[^<>]*>\s*Yes/.test(blob)) {
    reasons.push({
      kind: "canva",
      label: "Marqueur Canva « ContainsAiGeneratedContent = Yes »",
      detail: null,
    });
  }

  return reasons;
}

export async function analyzeFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  return analyzeBytes(bytes);
}

export function isSupportedFile(name) {
  const ext = name.split(".").pop()?.toLowerCase();
  return SUPPORTED_EXTENSIONS.includes(ext);
}
