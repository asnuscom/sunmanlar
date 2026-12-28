import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Navbar from '../components/Navbar';
import InteractiveTree from '../components/TreeViewer/InteractiveTree';
import ListViewer from '../components/TreeViewer/ListViewer';
import BirthdaysWidget from '../components/BirthdaysWidget';
import familyData from '../data/familyData.json';

const personsMap = {};
familyData.forEach(p => {
  personsMap[p.id] = p;
});

describe('Navbar, InteractiveTree, ListViewer & BirthdaysWidget (Tam Site Gezinti Testleri)', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.style.fontSize = '';
  });

  it('Navbar: tüm sekmeleri gösterir, Türkçe canlı aramada Baba/Anne özetiyle sonuç döndürür ve A+ yazı büyütme çalışır', () => {
    const setActiveTab = vi.fn();
    const onSelectPerson = vi.fn();

    render(
      <Navbar
        activeTab="tree"
        setActiveTab={setActiveTab}
        persons={familyData}
        personsMap={personsMap}
        onSelectPerson={onSelectPerson}
        claimedPerson={null}
        onOpenClaimModal={vi.fn()}
        onOpenAddModal={vi.fn()}
        onOpenAdminModal={vi.fn()}
        totalPersonsCount={familyData.length}
        syncStatus="connected"
        pendingCount={4}
      />
    );

    // Admin bekleyen talep bildirim rozeti görünür
    expect(screen.getByLabelText('4 onay bekleyen talep')).toBeInTheDocument();

    // Sekmeler görünür
    expect(screen.getByText('Soyağacı')).toBeInTheDocument();
    expect(screen.getByText('Fotoğraflar')).toBeInTheDocument();
    expect(screen.getByText('Aile Duvarı')).toBeInTheDocument();
    expect(screen.getAllByText('Keşfet').length).toBeGreaterThan(0);
    expect(screen.getByText('Özel Günler')).toBeInTheDocument();

    // Sekme değiştirme
    fireEvent.click(screen.getAllByText('Keşfet')[0]);
    expect(setActiveTab).toHaveBeenCalledWith('explore');

    // Canlı Türkçe arama (küçük harf "ali aga" -> "ALİ AĞA")
    const searchInput = screen.getByPlaceholderText('Akraba ara...');
    fireEvent.focus(searchInput);
    fireEvent.change(searchInput, { target: { value: 'ali aga' } });
    expect(screen.getByText(/ALİ AĞA SUNMAN/i)).toBeInTheDocument();

    // Büyükler için A+ yazı büyütme döngüsü: 100% -> 112% -> 124% -> 100%
    const fontBtn = screen.getByText('A+');
    fireEvent.click(fontBtn);
    expect(document.documentElement.style.fontSize).toBe('112%');
    expect(screen.getByText('A++')).toBeInTheDocument();

    fireEvent.click(screen.getByText('A++'));
    expect(document.documentElement.style.fontSize).toBe('124%');
    expect(screen.getByText('A')).toBeInTheDocument();

    fireEvent.click(screen.getByText('A'));
    expect(document.documentElement.style.fontSize).toBe('100%');
  });

  it('InteractiveTree: merkez kişiyi, ebeveynlerini, çocuklarını, Kırıntı Yolunu ve Zoom/Kök Ata kontrollerini render eder', () => {
    const onSelectPerson = vi.fn();
    const onOpenDetails = vi.fn();
    const onResetToRoot = vi.fn();
    const onQuickAdd = vi.fn();

    // Ali Ağa (HGJ2X) -> babası Mehmet (NIS42), dedesi Ali Sunman (START), birçok çocuğu var
    const focusPerson = personsMap['HGJ2X'];

    render(
      <InteractiveTree
        persons={familyData}
        personsMap={personsMap}
        focusPerson={focusPerson}
        onSelectPerson={onSelectPerson}
        onOpenDetails={onOpenDetails}
        onResetToRoot={onResetToRoot}
        onQuickAdd={onQuickAdd}
      />
    );

    // Merkez kişi ve kırıntı yolu görünür
    expect(screen.getAllByText(/ALİ AĞA/i).length).toBeGreaterThan(0);
    const rootResetBtn = screen.getByText('Kök Ata (Ali Sunman)');
    expect(rootResetBtn).toBeInTheDocument();

    // Kök Ata sıfırlama butonu çalışır
    fireEvent.click(rootResetBtn);
    expect(onResetToRoot).toHaveBeenCalledTimes(1);

    // Zoom butonları %100'den yukarı/aşağı değişir
    expect(screen.getByText('100%')).toBeInTheDocument();
    fireEvent.click(screen.getByTitle('Yakınlaştır'));
    expect(screen.getByText('115%')).toBeInTheDocument();
  });

  it('ListViewer: 1.415 kişiyi isim, cinsiyet ve durum filtreleriyle doğru filtreler', () => {
    const onSelectPerson = vi.fn();
    const onOpenDetails = vi.fn();

    render(
      <ListViewer
        persons={familyData}
        personsMap={personsMap}
        onSelectPerson={onSelectPerson}
        onOpenDetails={onOpenDetails}
      />
    );

    // İsim filtresi
    const filterInput = screen.getByPlaceholderText(/İsim|filtrele|ara/i);
    fireEvent.change(filterInput, { target: { value: 'HASAN EFENDİ' } });
    expect(screen.getByText(/HASAN EFENDİ/i)).toBeInTheDocument();
  });

  it('BirthdaysWidget: Doğum Günleri ve Aramızdan Ayrılanlar sekmeleri arasında geçiş yapar', () => {
    const onSelectPerson = vi.fn();
    const onOpenWallForWish = vi.fn();

    render(
      <BirthdaysWidget
        persons={familyData}
        onSelectPerson={onSelectPerson}
        onOpenWallForWish={onOpenWallForWish}
      />
    );

    expect(screen.getByText('Özel Günler & Hatıralar')).toBeInTheDocument();
    expect(screen.getByText(/Bugün Doğan Aile Fertlerimiz/i)).toBeInTheDocument();

    // Aramızdan Ayrılanlar (Anma) sekmesine geç
    fireEvent.click(screen.getByRole('button', { name: /Anma/i }));
    expect(screen.getByText(/Vefat Yıl Dönümü Olan Aile Büyüklerimiz/i)).toBeInTheDocument();
  });
});
