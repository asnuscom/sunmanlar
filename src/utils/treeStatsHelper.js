/**
 * Kök atadan seçili kişiye kadar olan soy yolunu (Breadcrumb) ve
 * 1.415 kişilik Sunmanlar ailesi istatistiklerini hesaplar.
 */
import { getPersonGeneration, getPersonBranch } from './branchHelper';

export function getAncestorBreadcrumb(person, personsMap, maxDepth = 12) {
  if (!person || !personsMap) return [];
  const path = [];
  const visited = new Set();
  let current = person;

  while (current && !visited.has(current.id) && path.length < maxDepth) {
    visited.add(current.id);
    path.unshift(current);
    // Önce baba hattını, yoksa anne hattını takip et
    const nextParentId = current.fatherId && personsMap[current.fatherId]
      ? current.fatherId
      : (current.motherId && personsMap[current.motherId] ? current.motherId : null);
    current = nextParentId ? personsMap[nextParentId] : null;
  }

  return path;
}

export function computeFamilyStats(persons, personsMap) {
  if (!persons || persons.length === 0) return null;

  const maleNames = {};
  const femaleNames = {};
  const branchCounts = {};
  let maxGen = 1;
  let livingCount = 0;
  let deceasedCount = 0;
  let mostChildrenPerson = null;

  persons.forEach(p => {
    // Living vs Deceased
    if (p.deathDate) deceasedCount++;
    else livingCount++;

    // Name frequency (clean first token)
    const rawName = (p.firstName || '').trim();
    if (rawName && rawName !== '.' && rawName.length >= 2) {
      const normalized = rawName.split(/\s+/)[0].toLocaleUpperCase('tr-TR');
      if (p.gender === 'male') {
        maleNames[normalized] = (maleNames[normalized] || 0) + 1;
      } else if (p.gender === 'female') {
        femaleNames[normalized] = (femaleNames[normalized] || 0) + 1;
      }
    }

    // Most children
    const childCount = p.childrenIds?.length || 0;
    if (childCount > (mostChildrenPerson?.childrenIds?.length || 0)) {
      mostChildrenPerson = p;
    }

    // Generation
    const gen = getPersonGeneration(p, personsMap);
    if (gen > maxGen) maxGen = gen;

    // Branch
    const branch = getPersonBranch(p, personsMap);
    if (branch?.name) {
      branchCounts[branch.name] = (branchCounts[branch.name] || 0) + 1;
    }
  });

  const topMaleNames = Object.entries(maleNames)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const topFemaleNames = Object.entries(femaleNames)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const topBranches = Object.entries(branchCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return {
    total: persons.length,
    livingCount,
    deceasedCount,
    maxGen,
    topMaleNames,
    topFemaleNames,
    topBranches,
    mostChildrenPerson
  };
}
