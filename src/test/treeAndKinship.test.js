import { describe, it, expect } from 'vitest';
import { getAncestorBreadcrumb, computeFamilyStats } from '../utils/treeStatsHelper';
import { findKinshipPath } from '../utils/relationshipCalculator';
import familyData from '../data/familyData.json';

describe('Ağaç İstatistikleri, Kırıntı Yolu & Gerçek 1.415 Kişilik Veri Bütünlüğü', () => {
  const personsMap = {};
  familyData.forEach(p => {
    personsMap[p.id] = p;
  });

  it('1.415 kişilik Sunmanlar veri seti eksiksiz ve kök ata (START) mevcut', () => {
    expect(familyData.length).toBe(1415);
    expect(personsMap['START']).toBeDefined();
    expect(personsMap['START'].firstName).toBe('ALİ');
    expect(personsMap['START'].lastName).toBe('SUNMAN');
  });

  it('getAncestorBreadcrumb kökten toruna kadar doğru soy zinciri üretir', () => {
    // START (ALİ) -> NIS42 (MEHMET) -> HGJ2X (ALİ AĞA) -> MXR17 (AYŞE)
    const path = getAncestorBreadcrumb(personsMap['MXR17'], personsMap);
    expect(path.map(p => p.id)).toEqual(['START', 'NIS42', 'HGJ2X', 'MXR17']);
  });

  it('computeFamilyStats gerçek veriden kuşak, isim ve kol istatistiklerini hesaplar', () => {
    const stats = computeFamilyStats(familyData, personsMap);
    expect(stats.total).toBe(1415);
    expect(stats.maxGen).toBeGreaterThanOrEqual(5);
    expect(stats.topMaleNames.length).toBe(5);
    expect(stats.topFemaleNames.length).toBe(5);
    expect(stats.mostChildrenPerson).toBeDefined();
    expect(stats.mostChildrenPerson.childrenIds.length).toBeGreaterThan(5);
  });

  it('findKinshipPath iki aile bireyi arasındaki Türkçe akrabalık bağını doğru bulur', () => {
    const selfRel = findKinshipPath('START', 'START', personsMap);
    expect(selfRel.type).toBe('SELF');
    expect(selfRel.text).toBe('Kendiniz');

    // NIS42 (MEHMET) -> babası START (ALİ)
    const fatherRel = findKinshipPath('NIS42', 'START', personsMap);
    expect(fatherRel).not.toBeNull();
    expect(fatherRel.text.toLowerCase()).toContain('baba');

    // HGJ2X (ALİ AĞA) -> dedesi START (ALİ)
    const grandFatherRel = findKinshipPath('HGJ2X', 'START', personsMap);
    expect(grandFatherRel).not.toBeNull();
    expect(grandFatherRel.path.length).toBe(2);
  });
});
