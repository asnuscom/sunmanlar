/**
 * Türkçe karakter uyumlu arama, adaşlık ayırt etme (ebeveyn özeti)
 * ve istemci tarafı fotoğraf sıkıştırma yardımcıları.
 */

export function normalizeTr(str = '') {
  return String(str)
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim();
}

export function matchesPersonSearch(person, query, personsMap = null) {
  if (!query || !query.trim()) return true;
  const tokens = normalizeTr(query).split(/\s+/).filter(Boolean);
  const fatherName = personsMap && person.fatherId && personsMap[person.fatherId] ? personsMap[person.fatherId].firstName : '';
  const motherName = personsMap && person.motherId && personsMap[person.motherId] ? personsMap[person.motherId].firstName : '';
  const full = normalizeTr(
    `${person.firstName || ''} ${person.lastName || ''} ${person.maidenName || ''} ${person.nickname || ''} ${person.lakap || ''} ${fatherName} ${motherName}`
  );
  return tokens.every(t => full.includes(t));
}

/**
 * Aynı isimli akrabaları (adaşlık) ayırt etmek için "Baba: X • Anne: Y" özeti üretir.
 */
export function getParentSummary(person, personsMap) {
  if (!person || !personsMap) return '';
  const parts = [];
  if (person.fatherId && personsMap[person.fatherId]) {
    parts.push(`Baba: ${personsMap[person.fatherId].firstName}`);
  }
  if (person.motherId && personsMap[person.motherId]) {
    parts.push(`Anne: ${personsMap[person.motherId].firstName}`);
  }
  if (parts.length === 0 && person.spouseIds?.length > 0) {
    const sp = personsMap[person.spouseIds[0]];
    if (sp) parts.push(`Eş: ${sp.firstName}`);
  }
  return parts.join(' • ');
}

/**
 * Tarayıcıda <canvas> ile fotoğrafı maxWidth/maxHeight ve JPEG kalitesine sıkıştırır.
 * Storage kotasını korumak ve mobil yüklemeyi hızlandırmak için kullanılır.
 */
export function compressImageFile(file, maxDimension = 1600, quality = 0.8) {
  return new Promise((resolve) => {
    if (!file || !file.type?.startsWith('image/')) {
      resolve(file);
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width <= maxDimension && height <= maxDimension && file.size < 400 * 1024) {
        resolve(file);
        return;
      }

      if (width > height && width > maxDimension) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else if (height >= width && height > maxDimension) {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const compressed = new File(
            [blob],
            file.name.replace(/\.[^.]+$/, '.jpg'),
            { type: 'image/jpeg', lastModified: Date.now() }
          );
          resolve(compressed);
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

/**
 * YouTube URL'sinden (watch, youtu.be, shorts, embed) 11 karakterlik video ID'sini güvenli şekilde çıkarır.
 */
export function extractYouTubeId(url = '') {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match && match[1]) return match[1];
  }
  return null;
}
