import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import WallFeed from '../components/FamilyWall/WallFeed';
import PhotoGallery from '../components/Gallery/PhotoGallery';
import PersonModal from '../components/PersonModal';

const samplePersons = [
  {
    id: 'START',
    firstName: 'ALİ',
    lastName: 'SUNMAN',
    gender: 'male',
    birthDate: '1885-03-10',
    deathDate: '1960-05-01',
    burialPlace: 'Hendek Merkez Mezarlığı',
    burialMapsUrl: 'https://maps.google.com/?q=Hendek',
    childrenIds: ['P2'],
    spouseIds: []
  },
  {
    id: 'P2',
    firstName: 'MEHMET',
    lastName: 'SUNMAN',
    gender: 'male',
    birthDate: '1988-07-15',
    deathDate: '',
    fatherId: 'START',
    instagram: 'mehmetsunman',
    facebook: 'facebook.com/mehmetsunman',
    childrenIds: [],
    spouseIds: []
  }
];

const personsMap = { START: samplePersons[0], P2: samplePersons[1] };

describe('Gizlilik, Aile Duvarı (YouTube + Facebook), Fotoğraf Köşesi & Kişi Profili', () => {
  it('WallFeed: family gönderilerini ziyaretçiden gizler, YouTube iframe ve Facebook paylaşımını doğru render eder', () => {
    const posts = [
      {
        id: 'p1',
        title: 'Köy Bayramı Videosu',
        content: 'Harika bir gün!',
        category: 'anı',
        visibility: 'public',
        youtubeUrl: 'https://youtu.be/dQw4w9WgXcQ',
        authorName: 'Ali',
        date: 'Bugün',
        likes: 5,
        comments: []
      },
      {
        id: 'p2',
        title: 'Sadece Aileye Özel Duyuru',
        content: 'İç iletişim notu',
        category: 'duyuru',
        visibility: 'family',
        authorName: 'Admin',
        date: 'Bugün',
        likes: 2,
        comments: []
      }
    ];

    const { rerender } = render(
      <WallFeed posts={posts} canViewFamily={false} onOpenClaimModal={vi.fn()} />
    );

    // Public post görünür, family post gizli
    expect(screen.getByText('Köy Bayramı Videosu')).toBeInTheDocument();
    expect(screen.queryByText('Sadece Aileye Özel Duyuru')).not.toBeInTheDocument();
    expect(screen.getByText(/yalnızca doğrulanmış aile üyelerine özel paylaşım gizlendi/i)).toBeInTheDocument();

    // YouTube iframe privacy-enhanced embed
    const iframe = document.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe.getAttribute('src')).toContain('youtube-nocookie.com/embed/dQw4w9WgXcQ');

    // Public postta Facebook paylaş linki var
    expect(screen.getByText('Facebook')).toBeInTheDocument();

    // Doğrulanmış aile üyesi (canViewFamily=true) olduğunda family post da görünür
    rerender(<WallFeed posts={posts} canViewFamily={true} />);
    expect(screen.getByText('Sadece Aileye Özel Duyuru')).toBeInTheDocument();
    expect(screen.getByText('Sadece Aile')).toBeInTheDocument();
  });

  it('PhotoGallery: family fotoğraflarını ziyaretçiden gizler, doğrulanmış üyeye gösterir', () => {
    const photos = [
      { id: 'ph1', title: '1965 Genel Fotoğraf', url: 'https://example.com/1.jpg', year: '1965', visibility: 'public', taggedPersons: ['START'] },
      { id: 'ph2', title: 'Özel Aile Yemeği', url: 'https://example.com/2.jpg', year: '2024', visibility: 'family', taggedPersons: ['P2'] }
    ];

    const { rerender } = render(
      <PhotoGallery
        photos={photos}
        persons={samplePersons}
        personsMap={personsMap}
        canViewFamily={false}
        onOpenClaimModal={vi.fn()}
      />
    );

    expect(screen.getByText('1965 Genel Fotoğraf')).toBeInTheDocument();
    expect(screen.queryByText('Özel Aile Yemeği')).not.toBeInTheDocument();
    expect(screen.getByText(/yalnızca doğrulanmış aile üyelerine özel fotoğraf gizlendi/i)).toBeInTheDocument();

    rerender(
      <PhotoGallery
        photos={photos}
        persons={samplePersons}
        personsMap={personsMap}
        canViewFamily={true}
      />
    );
    expect(screen.getByText('Özel Aile Yemeği')).toBeInTheDocument();
  });

  it('PhotoGallery: aynı isimli (adaş) iki kişiyi benzersiz ID ile etiketler, baba adıyla ayırt eder ve doğru profile yönlendirir', () => {
    const sameNamePersons = [
      { id: 'F1', firstName: 'ALİ AĞA', lastName: 'SUNMAN', gender: 'male', childrenIds: ['M1'], spouseIds: [] },
      { id: 'F2', firstName: 'HASAN', lastName: 'SUNMAN', gender: 'male', childrenIds: ['M2'], spouseIds: [] },
      { id: 'M1', firstName: 'MEHMET', lastName: 'SUNMAN', gender: 'male', fatherId: 'F1', childrenIds: [], spouseIds: [] },
      { id: 'M2', firstName: 'MEHMET', lastName: 'SUNMAN', gender: 'male', fatherId: 'F2', childrenIds: [], spouseIds: [] }
    ];
    const map = {};
    sameNamePersons.forEach(p => { map[p.id] = p; });

    const onSelectPerson = vi.fn();
    const photos = [
      { id: 'ph_same', title: 'İki Mehmet Hatırası', url: 'https://example.com/m.jpg', year: '1990', visibility: 'public', taggedPersons: ['M1', 'M2'] }
    ];

    render(
      <PhotoGallery
        photos={photos}
        persons={sameNamePersons}
        personsMap={map}
        onSelectPerson={onSelectPerson}
        canViewFamily={true}
      />
    );

    // Fotoğrafı aç -> her iki Mehmet de ayrı baba adıyla görünür
    fireEvent.click(screen.getByText('İki Mehmet Hatırası'));
    expect(screen.getByText('Baba: ALİ AĞA')).toBeInTheDocument();
    expect(screen.getByText('Baba: HASAN')).toBeInTheDocument();

    // Hasan'ın oğlu Mehmet'e tıkla -> M2 ID'li kişi seçilir
    fireEvent.click(screen.getByText('Baba: HASAN'));
    expect(onSelectPerson).toHaveBeenCalledWith(expect.objectContaining({ id: 'M2' }));
  });

  it('PhotoGallery: mevcut bir fotoğrafa sonradan "Bu Fotoğrafa Kişi Etiketle" ile etiket önerisi gönderilebilir', () => {
    const onRequestTagPhoto = vi.fn();
    const photos = [
      { id: 'ph_post', title: '1970 Köy Meydanı', url: 'https://example.com/k.jpg', year: '1970', visibility: 'public', taggedPersons: ['START'] }
    ];

    render(
      <PhotoGallery
        photos={photos}
        persons={samplePersons}
        personsMap={personsMap}
        onRequestTagPhoto={onRequestTagPhoto}
        canViewFamily={true}
      />
    );

    fireEvent.click(screen.getByText('1970 Köy Meydanı'));
    fireEvent.click(screen.getByText('Bu Fotoğrafa Kişi Etiketle'));
    const input = screen.getByPlaceholderText(/Fotoğrafta tanıdığınız kişiyi arayın/i);
    fireEvent.change(input, { target: { value: 'mehmet' } });
    fireEvent.click(screen.getByText('+ Etiket Öner'));

    expect(onRequestTagPhoto).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'ph_post' }),
      expect.objectContaining({ id: 'P2' })
    );
  });

  it('PersonModal: yaşayan kişinin özel bilgilerini ziyaretçiden gizler, üyeye açar; WhatsApp & Facebook butonları çalışır', () => {
    const { rerender } = render(
      <PersonModal
        person={samplePersons[1]}
        onClose={vi.fn()}
        personsMap={personsMap}
        onSelectPerson={vi.fn()}
        canViewFamily={false}
        isStaff={false}
      />
    );

    // Ziyaretçi: sadece doğum yılı (1988) görünür, tam tarih gizli ve sosyal medya kilitli
    expect(screen.getByText(/• D: 1988/)).toBeInTheDocument();
    expect(screen.queryByText(/1988-07-15/)).not.toBeInTheDocument();
    expect(screen.getByText('Sadece Aile Üyelerine Açık')).toBeInTheDocument();

    // WhatsApp & Facebook paylaş butonları görünür
    expect(screen.getByText('WhatsApp')).toBeInTheDocument();
    expect(screen.getByText('Facebook')).toBeInTheDocument();

    // Doğrulanmış aile üyesi (canViewFamily=true) -> tam tarih ve sosyal medya açık
    rerender(
      <PersonModal
        person={samplePersons[1]}
        onClose={vi.fn()}
        personsMap={personsMap}
        onSelectPerson={vi.fn()}
        canViewFamily={true}
        isStaff={true}
        onDirectStaffEdit={vi.fn()}
      />
    );
    expect(screen.getByText(/1988-07-15/)).toBeInTheDocument();
    expect(screen.queryByText('Sadece Aile Üyelerine Açık')).not.toBeInTheDocument();

    // Admin/Moderatör düzenleme sekmesinde "Doğrudan Kaydet (Yönetici)" görünür
    fireEvent.click(screen.getByText('Bilgi Güncelle'));
    expect(screen.getByText('Doğrudan Kaydet (Yönetici)')).toBeInTheDocument();
  });

  it('PersonModal: vefat etmiş atada kabir Google Maps Yol Tarifi linki herkese açık görünür', () => {
    render(
      <PersonModal
        person={samplePersons[0]}
        onClose={vi.fn()}
        personsMap={personsMap}
        onSelectPerson={vi.fn()}
        canViewFamily={false}
      />
    );
    expect(screen.getByText('Hendek Merkez Mezarlığı')).toBeInTheDocument();
    const mapLink = screen.getByText('Yol Tarifi').closest('a');
    expect(mapLink).toHaveAttribute('href', 'https://maps.google.com/?q=Hendek');
  });
});
