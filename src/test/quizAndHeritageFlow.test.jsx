import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FamilyQuiz from '../components/FamilyHub/FamilyQuiz';
import FamilyHeritage from '../components/FamilyHub/FamilyHeritage';
import familyData from '../data/familyData.json';

const personsMap = {};
familyData.forEach(p => {
  personsMap[p.id] = p;
});

describe('FamilyQuiz (Tam 5 Soruluk Oyun Akışı) & FamilyHeritage (Tarif/Gelenek Akışı)', () => {
  it('FamilyQuiz: 5 sorunun tamamını oynayıp sonuç, rütbe, WhatsApp paylaşım ve Tekrar Oyna ekranına ulaşır', () => {
    render(<FamilyQuiz persons={familyData} personsMap={personsMap} />);

    for (let step = 1; step <= 5; step++) {
      expect(screen.getByText(`Soru ${step} / 5`)).toBeInTheDocument();
      // 4 seçenek butonundan ilkine tıkla
      const optionButtons = screen.getAllByRole('button');
      fireEvent.click(optionButtons[0]);

      // Sonraki Soru veya Sonucu Gör butonuna bas
      const nextBtn = screen.getByRole('button', { name: /Sonraki Soru|Sonucu Gör/i });
      fireEvent.click(nextBtn);
    }

    // Sonuç ekranı görünür
    expect(screen.getByText(/Skorunu WhatsApp'ta Paylaş/i)).toBeInTheDocument();
    expect(screen.getByText(/Tekrar Oyna/i)).toBeInTheDocument();

    // Tekrar Oyna -> Soru 1 / 5'e döner
    fireEvent.click(screen.getByText(/Tekrar Oyna/i));
    expect(screen.getByText('Soru 1 / 5')).toBeInTheDocument();
  });

  it('FamilyHeritage: tarif/gelenek filtrelemesi ve yeni tarif onaya gönderme akışı çalışır', () => {
    const onSubmitHeritage = vi.fn();
    render(
      <FamilyHeritage
        items={[]}
        onSubmitHeritage={onSubmitHeritage}
        claimedPerson={personsMap['START']}
      />
    );

    // Filtre testi: sadece Aile Tarifleri
    fireEvent.click(screen.getByText('🍲 Aile Tarifleri'));
    expect(screen.getByText(/Büyükannenin Bayram El Açması Böreği/i)).toBeInTheDocument();
    expect(screen.queryByText(/Sülale İçi Lakapların Hikayesi/i)).not.toBeInTheDocument();

    // Yeni Tarif / Gelenek ekleme modalı
    fireEvent.click(screen.getByText('Tarif / Gelenek Ekle'));
    fireEvent.change(screen.getByPlaceholderText(/Köy Fırınında Mısır Ekmeği/i), {
      target: { value: 'Dedemin Fırın Sütlacı' }
    });
    fireEvent.change(screen.getByPlaceholderText(/Detayları buraya yazabilirsiniz/i), {
      target: { value: 'Köy sütü ve pirinçle taş fırında pişirilir.' }
    });
    fireEvent.click(screen.getByText('Onaya Gönder'));

    expect(onSubmitHeritage).toHaveBeenCalledTimes(1);
    expect(onSubmitHeritage.mock.calls[0][0].title).toBe('Dedemin Fırın Sütlacı');
  });
});
