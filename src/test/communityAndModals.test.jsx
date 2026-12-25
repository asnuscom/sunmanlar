import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AddPersonModal from '../components/AddPersonModal';
import AdminModal from '../components/AdminPanel/AdminModal';
import CommunityHub from '../components/FamilyHub/CommunityHub';
import FanChartViewer from '../components/TreeViewer/FanChartViewer';
import StatsWidget from '../components/StatsWidget';
import familyData from '../data/familyData.json';

const personsMap = {};
familyData.forEach(p => {
  personsMap[p.id] = p;
});

describe('AddPersonModal (Mükerrer Uyarı & Mini Ağaç), AdminModal (Roller), CommunityHub & Yelpaze', () => {
  it('AddPersonModal: aynı isim girildiğinde mükerrer uyarısı ve Mini Ağaç önizlemesi açılır ama eklemeyi engellemez', () => {
    const onAddRequest = vi.fn();
    render(
      <AddPersonModal
        isOpen={true}
        onClose={vi.fn()}
        persons={familyData}
        personsMap={personsMap}
        onAddRequest={onAddRequest}
        onSelectExistingPerson={vi.fn()}
      />
    );

    const nameInput = screen.getByPlaceholderText(/Örn: Ali, Mehmet, Zeynep/i);
    fireEvent.change(nameInput, { target: { value: 'MEHMET' } });

    // Mükerrer uyarısı görünür
    expect(screen.getByText(/Bu kişi ağaçta zaten kayıtlı olabilir/i)).toBeInTheDocument();

    // Mini Ağaç butonuna tıkla -> Anne & Baba başlığı modal içinde açılır
    const miniTreeBtns = screen.getAllByText('Mini Ağaç');
    fireEvent.click(miniTreeBtns[0]);
    expect(screen.getByText('Anne & Baba')).toBeInTheDocument();

    // Form yine de engellenmeden gönderilebilir
    const submitBtn = screen.getByRole('button', { name: /Aile Ağacına Ekle!/i });
    fireEvent.click(submitBtn);
    expect(onAddRequest).toHaveBeenCalledTimes(1);
  });

  it('AdminModal: admin tüm sekmeleri (Kullanıcılar, Bulut), moderator ise sadece onay sekmelerini görür', () => {
    const pendingRequests = [
      {
        id: 'req1',
        type: 'NEW_HERITAGE',
        heritageData: { title: 'Bayram Böreği', content: 'Tarif detayı', authorName: 'Ayşe' }
      }
    ];
    const usersList = [
      { uid: 'u1', email: 'casska@asnus.com', displayName: 'Admin', role: 'admin', linkedPersonId: 'START' },
      { uid: 'u2', email: 'mod@sunman.tr', displayName: 'Mod', role: 'moderator', linkedPersonId: null }
    ];

    const { rerender } = render(
      <AdminModal
        isOpen={true}
        onClose={vi.fn()}
        pendingRequests={pendingRequests}
        onApproveRequest={vi.fn()}
        onRejectRequest={vi.fn()}
        totalPersonsCount={1415}
        allPersons={familyData}
        personsMap={personsMap}
        currentUser={{ uid: 'u1', email: 'casska@asnus.com' }}
        currentUserProfile={{ role: 'admin' }}
        authLoading={false}
        usersList={usersList}
        onUpdateUserRole={vi.fn()}
      />
    );

    // Admin "Kullanıcılar" ve "Bulut & Migrasyon" sekmelerini görür
    expect(screen.getByText(/Kullanıcılar \(2\)/)).toBeInTheDocument();
    expect(screen.getByText('Bulut & Migrasyon')).toBeInTheDocument();

    // Duvar sekmesinde NEW_HERITAGE talebi görünür
    fireEvent.click(screen.getByText(/Duvar \(1\)/));
    expect(screen.getByText('Bayram Böreği')).toBeInTheDocument();

    // Moderatör girişinde Kullanıcılar ve Bulut sekmeleri gizlenir
    rerender(
      <AdminModal
        isOpen={true}
        onClose={vi.fn()}
        pendingRequests={pendingRequests}
        onApproveRequest={vi.fn()}
        onRejectRequest={vi.fn()}
        totalPersonsCount={1415}
        allPersons={familyData}
        personsMap={personsMap}
        currentUser={{ uid: 'u2', email: 'mod@sunman.tr' }}
        currentUserProfile={{ role: 'moderator' }}
        authLoading={false}
        usersList={[]}
      />
    );
    expect(screen.queryByText(/Kullanıcılar/)).not.toBeInTheDocument();
    expect(screen.queryByText('Bulut & Migrasyon')).not.toBeInTheDocument();
  });

  it('CommunityHub: Zaman Tüneli, Meslek Rehberi kilidi, Miras & Tarifler ve Bilgi Yarışması çalışır', () => {
    render(
      <CommunityHub
        persons={familyData}
        personsMap={personsMap}
        photos={[{ id: 'ph1', title: '1965 Hendek', year: '1965', visibility: 'public', url: 'https://example.com/a.jpg' }]}
        heritageItems={[]}
        canViewFamily={false}
        onOpenClaimModal={vi.fn()}
      />
    );

    // 1. Zaman Tüneli varsayılan sekmede açık
    expect(screen.getByText('1965 Hendek')).toBeInTheDocument();

    // 2. Meslek Rehberi ziyaretçiye kilitli
    fireEvent.click(screen.getByText(/Meslek Rehberi/));
    expect(screen.getByText(/Sadece Aile Üyelerine Açıktır/i)).toBeInTheDocument();

    // 3. Miras & Tarifler sekmesi
    fireEvent.click(screen.getByText('Miras & Tarifler'));
    expect(screen.getByText(/Büyükannenin Bayram El Açması Böreği/i)).toBeInTheDocument();

    // 4. Bilgi Yarışması sekmesi
    fireEvent.click(screen.getByText('Bilgi Yarışması'));
    expect(screen.getByText('Sunmanlar Bilgi Yarışması')).toBeInTheDocument();
    expect(screen.getByText(/Soru 1 \/ 5/)).toBeInTheDocument();
  });

  it('FanChartViewer & StatsWidget gerçek 1.415 kişilik veriyi hatasız çizer', () => {
    const target = personsMap['MXR17']; // Ayşe (Ali Ağa'nın kızı, Mehmet'in torunu, Ali Sunman'ın büyük torunu)
    const { container } = render(
      <>
        <FanChartViewer focusPerson={target} personsMap={personsMap} onSelectPerson={vi.fn()} onOpenDetails={vi.fn()} />
        <StatsWidget persons={familyData} personsMap={personsMap} onSelectPerson={vi.fn()} />
      </>
    );

    expect(container.querySelector('svg')).not.toBeNull();
    expect(screen.getByText('Yelpaze Şecere (Fan Chart)')).toBeInTheDocument();
    expect(screen.getByText('Sunmanlar Aile İstatistikleri')).toBeInTheDocument();
    expect(screen.getByText('1415')).toBeInTheDocument();
  });
});
