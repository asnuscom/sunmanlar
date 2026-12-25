import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PersonModal from '../components/PersonModal';
import AddPersonModal from '../components/AddPersonModal';
import KinshipModal from '../components/KinshipModal';
import MemorialsAndArchiveModal from '../components/MemorialsAndArchiveModal';
import TreePosterModal from '../components/TreePoster/TreePosterModal';
import familyData from '../data/familyData.json';

const personsMap = {};
familyData.forEach(p => {
  personsMap[p.id] = p;
});

describe('Regresyon Testleri — Rules of Hooks (Kapalı -> Açık Geçişi) & Stale Form Koruması', () => {
  it('PersonModal: person=null -> person=X geçişinde crash olmaz ve kişi değişince editForm sıfırlanır', () => {
    const p1 = { ...personsMap['START'], instagram: 'ali_insta', bio: 'Ali biyografi' };
    const p2 = { ...personsMap['HGJ2X'], instagram: 'aliaga_insta', bio: 'Ali Ağa biyografi' };

    const { rerender } = render(
      <PersonModal person={null} onClose={vi.fn()} personsMap={personsMap} onSelectPerson={vi.fn()} />
    );

    // Kapalıdan açığa geçiş (önceki bug burada crash veriyordu)
    rerender(
      <PersonModal person={p1} onClose={vi.fn()} personsMap={personsMap} onSelectPerson={vi.fn()} />
    );
    fireEvent.click(screen.getByText('Bilgi Güncelle'));
    expect(screen.getByDisplayValue('ali_insta')).toBeInTheDocument();

    // Modal kapanmadan başka bir kişiye geçiş -> editForm yeni kişinin bilgilerini almalı
    rerender(
      <PersonModal person={p2} onClose={vi.fn()} personsMap={personsMap} onSelectPerson={vi.fn()} />
    );
    fireEvent.click(screen.getByText('Bilgi Güncelle'));
    expect(screen.getByDisplayValue('aliaga_insta')).toBeInTheDocument();
    expect(screen.queryByDisplayValue('ali_insta')).not.toBeInTheDocument();
  });

  it('AddPersonModal: isOpen=false -> isOpen=true geçişinde Rules of Hooks hatası vermez', () => {
    const { rerender } = render(
      <AddPersonModal isOpen={false} onClose={vi.fn()} persons={familyData} personsMap={personsMap} />
    );
    rerender(
      <AddPersonModal isOpen={true} onClose={vi.fn()} persons={familyData} personsMap={personsMap} />
    );
    expect(screen.getByText('Ağaca Yeni Kişi Ekle')).toBeInTheDocument();
  });

  it('KinshipModal: isOpen=false -> isOpen=true geçişinde crash olmaz', () => {
    const { rerender } = render(
      <KinshipModal isOpen={false} onClose={vi.fn()} persons={familyData} personsMap={personsMap} />
    );
    rerender(
      <KinshipModal isOpen={true} onClose={vi.fn()} persons={familyData} personsMap={personsMap} />
    );
    expect(screen.getAllByText(/Akrabalık/i).length).toBeGreaterThan(0);
  });

  it('MemorialsAndArchiveModal: isOpen=false -> isOpen=true geçişinde crash olmaz', () => {
    const { rerender } = render(
      <MemorialsAndArchiveModal isOpen={false} onClose={vi.fn()} onSelectPerson={vi.fn()} personsMap={personsMap} />
    );
    rerender(
      <MemorialsAndArchiveModal isOpen={true} onClose={vi.fn()} onSelectPerson={vi.fn()} personsMap={personsMap} />
    );
    expect(screen.getByText(/Hendek Merkez Aile Mezarlığı/i)).toBeInTheDocument();
  });

  it('TreePosterModal: isOpen=false -> isOpen=true geçişinde crash olmaz', () => {
    const { rerender } = render(
      <TreePosterModal isOpen={false} onClose={vi.fn()} persons={familyData} personsMap={personsMap} />
    );
    rerender(
      <TreePosterModal isOpen={true} onClose={vi.fn()} persons={familyData} personsMap={personsMap} />
    );
    expect(screen.getAllByText(/Poster|Şecere/i).length).toBeGreaterThan(0);
  });
});
