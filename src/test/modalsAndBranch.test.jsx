import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ClaimProfileModal from '../components/ClaimProfileModal';
import KinshipModal from '../components/KinshipModal';
import MemorialsAndArchiveModal from '../components/MemorialsAndArchiveModal';
import TreePosterModal from '../components/TreePoster/TreePosterModal';
import { getPersonBranch, getPersonGeneration } from '../utils/branchHelper';
import familyData from '../data/familyData.json';

const personsMap = {};
familyData.forEach(p => {
  personsMap[p.id] = p;
});

describe('Tüm Modallar (Claim, Kinship, Arşiv, Poster) & branchHelper Testleri', () => {
  it('branchHelper: kök ata, kollar ve kuşak derinliğini doğru hesaplar', () => {
    expect(getPersonGeneration(personsMap['START'], personsMap)).toBe(1);
    expect(getPersonGeneration(personsMap['NIS42'], personsMap)).toBe(2);
    expect(getPersonGeneration(personsMap['HGJ2X'], personsMap)).toBe(3);

    expect(getPersonBranch(personsMap['START'], personsMap).id).toBe('START');
    expect(getPersonBranch(personsMap['HGJ2X'], personsMap).name).toBe('Ali Ağa Kolu');
    expect(getPersonBranch(personsMap['Z141M'], personsMap).name).toBe('Hasan Efendi Kolu');
    expect(getPersonBranch(personsMap['MM62G'], personsMap).name).toBe('Laz Osman Kolu');
  });

  it('ClaimProfileModal: giriş yapmadan sahiplenme formunu kilitler, üye girişi yapıldığında profil sahiplenme talebi gönderir', () => {
    const onClaimRequest = vi.fn();
    const { rerender } = render(
      <ClaimProfileModal
        isOpen={true}
        onClose={vi.fn()}
        persons={familyData}
        personsMap={personsMap}
        onClaimRequest={onClaimRequest}
        currentClaimedPerson={null}
        onUnclaim={vi.fn()}
        currentUser={null}
      />
    );

    // Giriş yapılmamışken zorunlu üye girişi ekranı görünür, profil arama gizlidir
    expect(screen.getByText('Üye Girişi Gerekli')).toBeInTheDocument();
    expect(screen.getByText('Üye Ol')).toBeInTheDocument();
    expect(screen.getByText('Google')).toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/İsminizi yazın/i)).not.toBeInTheDocument();

    // Giriş yapıldığında sahiplenme formu açılır
    rerender(
      <ClaimProfileModal
        isOpen={true}
        onClose={vi.fn()}
        persons={familyData}
        personsMap={personsMap}
        onClaimRequest={onClaimRequest}
        currentClaimedPerson={null}
        onUnclaim={vi.fn()}
        currentUser={{ uid: 'uid_test_1', email: 'uye@sunman.tr' }}
        currentUserProfile={{ displayName: 'Ali Ağa Torunu', email: 'uye@sunman.tr' }}
      />
    );

    // Kişi ara ve seç
    const searchInput = screen.getByPlaceholderText(/İsminizi yazın/i);
    fireEvent.change(searchInput, { target: { value: 'ALİ AĞA' } });
    fireEvent.click(screen.getByText('Bu Benim'));

    // Gerçek ad gir ve gönder
    const nameInput = screen.getByPlaceholderText('Örn: Mehmet Sunman');
    fireEvent.change(nameInput, { target: { value: 'Ali Ağa Torunu' } });
    fireEvent.click(screen.getByText('Sahiplenme Talebini İlet'));

    expect(onClaimRequest).toHaveBeenCalledTimes(1);
    expect(onClaimRequest.mock.calls[0][0].personId).toBe('HGJ2X');
    expect(onClaimRequest.mock.calls[0][0].requesterUid).toBe('uid_test_1');
  });

  it('KinshipModal: açılır ve iki aile bireyi arasındaki akrabalık bağını hesaplama arayüzünü sunar', () => {
    render(
      <KinshipModal
        isOpen={true}
        onClose={vi.fn()}
        persons={familyData}
        personsMap={personsMap}
        claimedPerson={personsMap['HGJ2X']}
        onSelectPerson={vi.fn()}
      />
    );

    expect(screen.getAllByText(/Akrabalık/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ALİ AĞA/i).length).toBeGreaterThan(0);
  });

  it('MemorialsAndArchiveModal: mezarlıklar, belgeler ve sesli hatıralar sekmelerini sorunsuz gösterir', () => {
    render(
      <MemorialsAndArchiveModal
        isOpen={true}
        onClose={vi.fn()}
        onSelectPerson={vi.fn()}
        personsMap={personsMap}
      />
    );

    expect(screen.getByText(/Hendek Merkez Aile Mezarlığı/i)).toBeInTheDocument();
  });

  it('TreePosterModal: yazdırılabilir soyağacı poster önizlemesini ve ayarlarını render eder', () => {
    render(
      <TreePosterModal
        isOpen={true}
        onClose={vi.fn()}
        persons={familyData}
        personsMap={personsMap}
        initialRootPerson={personsMap['START']}
        claimedPerson={null}
      />
    );

    expect(screen.getAllByText(/Poster|Şecere/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ALİ/i).length).toBeGreaterThan(0);
  });
});
