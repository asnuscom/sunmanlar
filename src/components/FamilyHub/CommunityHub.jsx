import React, { useState, useMemo } from 'react';
import { 
  Clock, 
  MapPin, 
  Briefcase, 
  Camera, 
  Search, 
  Lock, 
  GitFork, 
  Calendar,
  Sparkles,
  Users,
  Trophy,
  Utensils
} from 'lucide-react';
import { normalizeTr } from '../../utils/textHelper';
import FamilyQuiz from './FamilyQuiz';
import FamilyHeritage from './FamilyHeritage';

/**
 * Sunmanlar Keşfet Merkezi:
 * 1. Zaman Tüneli (Timeline)
 * 2. Şehir & Göç Dağılımı ("Ailemiz Nerelerde?")
 * 3. Aile Dayanışma & Meslek Rehberi ("Bizde Kim Ne İş Yapar?")
 */
export default function CommunityHub({
  persons = [],
  personsMap = {},
  photos = [],
  heritageItems = [],
  onSubmitHeritage,
  claimedPerson = null,
  onSelectPerson,
  onOpenGallery,
  canViewFamily = false,
  onOpenClaimModal
}) {
  const [subTab, setSubTab] = useState('timeline'); // timeline | cities | professions
  const [timelineOrder, setTimelineOrder] = useState('asc'); // asc | desc
  const [selectedCity, setSelectedCity] = useState(null);
  const [professionSearch, setProfessionSearch] = useState('');

  // 1. ZAMAN TÜNELİ VERİLERİ (Doğum, Vefat ve Tarihli Fotoğraflar)
  const timelineEvents = useMemo(() => {
    const events = [];

    persons.forEach(p => {
      if (p.birthDate && /^\d{4}/.test(p.birthDate)) {
        const year = parseInt(p.birthDate.slice(0, 4), 10);
        if (year >= 1700 && year <= 2030) {
          events.push({
            id: `birth_${p.id}`,
            year,
            type: 'birth',
            title: `${p.firstName} ${p.lastName} doğdu`,
            subtitle: p.birthPlace || (p.gender === 'male' ? 'Erkek' : 'Kadın'),
            person: p
          });
        }
      }
      if (p.deathDate && /^\d{4}/.test(p.deathDate)) {
        const year = parseInt(p.deathDate.slice(0, 4), 10);
        if (year >= 1700 && year <= 2030) {
          events.push({
            id: `death_${p.id}`,
            year,
            type: 'death',
            title: `${p.firstName} ${p.lastName} vefat etti`,
            subtitle: p.burialPlace ? `Kabir: ${p.burialPlace}` : 'Rahmetle anıyoruz',
            person: p
          });
        }
      }
    });

    photos.forEach(ph => {
      if (ph.visibility === 'family' && !canViewFamily) return;
      if (ph.year && /^\d{4}/.test(String(ph.year))) {
        const year = parseInt(String(ph.year).slice(0, 4), 10);
        if (year >= 1700 && year <= 2030) {
          events.push({
            id: `photo_${ph.id}`,
            year,
            type: 'photo',
            title: ph.title,
            subtitle: ph.location || ph.description || 'Tarihi Aile Fotoğrafı',
            photo: ph
          });
        }
      }
    });

    return events.sort((a, b) => (timelineOrder === 'asc' ? a.year - b.year : b.year - a.year));
  }, [persons, photos, canViewFamily, timelineOrder]);

  // 2. ŞEHİR DAĞILIMI VERİLERİ
  const cityStats = useMemo(() => {
    const map = {};
    persons.forEach(p => {
      const rawPlace = p.currentCity || p.birthPlace || p.burialPlace || '';
      if (!rawPlace.trim()) return;
      // "Hendek / Sakarya" veya "Sakarya, Hendek" -> ilk anlamlı şehir/ilçe adı
      const parts = rawPlace.split(/[/,-]/).map(s => s.trim()).filter(Boolean);
      const primary = parts[parts.length - 1] || parts[0];
      if (!primary) return;
      const key = normalizeTr(primary);
      if (!map[key]) {
        map[key] = { label: primary, persons: [] };
      }
      map[key].persons.push(p);
    });

    return Object.values(map).sort((a, b) => b.persons.length - a.persons.length);
  }, [persons]);

  const maxCityCount = cityStats.length > 0 ? cityStats[0].persons.length : 1;

  // 3. MESLEK REHBERİ VERİLERİ
  const professionGroups = useMemo(() => {
    const map = {};
    const q = normalizeTr(professionSearch);

    persons.forEach(p => {
      if (!p.profession || !p.profession.trim()) return;
      const prof = p.profession.trim();
      if (q && !normalizeTr(`${prof} ${p.firstName} ${p.lastName}`).includes(q)) return;
      const key = normalizeTr(prof);
      if (!map[key]) {
        map[key] = { label: prof, persons: [] };
      }
      map[key].persons.push(p);
    });

    return Object.values(map).sort((a, b) => b.persons.length - a.persons.length);
  }, [persons, professionSearch]);

  const totalProfessionPersons = useMemo(
    () => persons.filter(p => p.profession && p.profession.trim()).length,
    [persons]
  );

  return (
    <div className="space-y-6">
      {/* Header & Sub-tabs */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-stone-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-600" />
            Sunmanlar Keşfet Merkezi
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Ailemizin kronolojik tarih şeridi, şehir dağılımı ve meslek dayanışma rehberi
          </p>
        </div>

        <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl overflow-x-auto">
          <button
            onClick={() => setSubTab('timeline')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              subTab === 'timeline' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>Zaman Tüneli ({timelineEvents.length})</span>
          </button>

          <button
            onClick={() => setSubTab('cities')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              subTab === 'cities' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
            <span>Şehirler ({cityStats.length})</span>
          </button>

          <button
            onClick={() => setSubTab('professions')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              subTab === 'professions' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
            <span>Meslek Rehberi ({totalProfessionPersons})</span>
          </button>

          <button
            onClick={() => setSubTab('heritage')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              subTab === 'heritage' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Utensils className="w-3.5 h-3.5 text-amber-600" />
            <span>Miras & Tarifler</span>
          </button>

          <button
            onClick={() => setSubTab('quiz')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              subTab === 'quiz' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>Bilgi Yarışması</span>
          </button>
        </div>
      </div>

      {/* TAB 1: ZAMAN TÜNELİ */}
      {subTab === 'timeline' && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-stone-100 pb-3">
            <div className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-600" />
              <span>Tarihsel Sıralama</span>
            </div>
            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl text-[11px] font-bold">
              <button
                onClick={() => setTimelineOrder('asc')}
                className={`px-2.5 py-1 rounded-lg ${timelineOrder === 'asc' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500'}`}
              >
                Eskiden Yeniye
              </button>
              <button
                onClick={() => setTimelineOrder('desc')}
                className={`px-2.5 py-1 rounded-lg ${timelineOrder === 'desc' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500'}`}
              >
                Yeniden Eskiye
              </button>
            </div>
          </div>

          {timelineEvents.length === 0 ? (
            <div className="text-center py-12 text-xs text-stone-500">
              Henüz tarihli kayıt bulunamadı. Profillere doğum/vefat yılı veya tarihli fotoğraflar eklendikçe zaman tüneli otomatik oluşacaktır.
            </div>
          ) : (
            <div className="relative pl-6 sm:pl-8 space-y-4 before:content-[''] before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-amber-200">
              {timelineEvents.slice(0, 80).map(ev => (
                <div
                  key={ev.id}
                  onClick={() => {
                    if (ev.person && onSelectPerson) onSelectPerson(ev.person);
                    else if (ev.photo && onOpenGallery) onOpenGallery();
                  }}
                  className="relative bg-stone-50 hover:bg-amber-50/70 border border-stone-200/80 hover:border-amber-300 rounded-2xl p-3.5 cursor-pointer transition-all flex items-center justify-between gap-3"
                >
                  {/* Timeline Dot */}
                  <span
                    className={`absolute -left-[22px] sm:-left-[26px] w-3.5 h-3.5 rounded-full border-2 border-white shadow-xs ${
                      ev.type === 'photo'
                        ? 'bg-indigo-500'
                        : ev.type === 'death'
                        ? 'bg-stone-500'
                        : 'bg-amber-500'
                    }`}
                  />

                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-white border border-stone-200 text-amber-800 shrink-0">
                      {ev.year}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-stone-900 truncate flex items-center gap-1.5">
                        {ev.type === 'photo' && <Camera className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                        <span>{ev.title}</span>
                      </div>
                      <div className="text-[11px] text-stone-500 truncate">{ev.subtitle}</div>
                    </div>
                  </div>

                  {ev.photo?.url && (
                    <img
                      src={ev.photo.url}
                      alt={ev.title}
                      className="w-12 h-10 rounded-lg object-cover border border-stone-200 shrink-0"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ŞEHİR & GÖÇ DAĞILIMI */}
      {subTab === 'cities' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Sol: Şehir Listesi */}
          <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-sm space-y-3 lg:col-span-1">
            <h3 className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Ailemiz Nerelerde?
            </h3>
            {cityStats.length === 0 ? (
              <p className="text-xs text-stone-500 leading-relaxed py-4">
                Henüz profillere şehir / doğum yeri bilgisi girilmemiş. Kendi profilinizden <strong>Bilgi Güncelle</strong> diyerek doğum yerinizi eklediğinizde burada otomatik listelenecektir.
              </p>
            ) : (
              <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                {cityStats.map(city => {
                  const isSelected = selectedCity?.label === city.label;
                  const pct = Math.max(8, Math.round((city.persons.length / maxCityCount) * 100));
                  return (
                    <button
                      key={city.label}
                      onClick={() => setSelectedCity(city)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all space-y-1.5 ${
                        isSelected
                          ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                          : 'bg-stone-50/70 border-stone-200/80 hover:bg-stone-100'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-stone-900">{city.label}</span>
                        <span className="font-extrabold text-emerald-800">{city.persons.length} kişi</span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sağ: Seçili Şehirdeki Akrabalar */}
          <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-sm lg:col-span-2 space-y-4">
            {!selectedCity ? (
              <div className="text-center py-14 space-y-2">
                <MapPin className="w-10 h-10 text-stone-300 mx-auto" />
                <h4 className="text-sm font-bold text-stone-700">Bir Şehir Seçin</h4>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Soldaki listeden bir şehre tıkladığınızda o şehirle bağlantılı Sunmanlar aile fertlerini görebilirsiniz.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h3 className="font-bold text-sm text-stone-900">
                    {selectedCity.label} ({selectedCity.persons.length} Kişi)
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[55vh] overflow-y-auto">
                  {selectedCity.persons.map(p => (
                    <div
                      key={p.id}
                      onClick={() => onSelectPerson && onSelectPerson(p)}
                      className="p-3 rounded-2xl bg-stone-50 hover:bg-amber-50 border border-stone-200/80 hover:border-amber-300 cursor-pointer flex items-center justify-between transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-stone-900 truncate">
                          {p.firstName} {p.lastName}
                        </div>
                        <div className="text-[10px] text-stone-500 truncate">
                          {p.birthPlace || p.burialPlace}
                        </div>
                      </div>
                      <GitFork className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: AİLE DAYANIŞMA & MESLEK REHBERİ (Doğrulanmış Üyelere Özel) */}
      {subTab === 'professions' && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm space-y-5">
          {!canViewFamily ? (
            <div className="text-center py-12 space-y-3 max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-stone-900">
                Meslek & Dayanışma Rehberi Sadece Aile Üyelerine Açıktır
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Kişisel verilerin korunması (KVKK) gereği aile içi meslek ve uzmanlık rehberini yalnızca profili doğrulanmış Sunmanlar aile üyeleri görüntüleyebilir.
              </p>
              {onOpenClaimModal && (
                <button
                  onClick={onOpenClaimModal}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                >
                  Üye Girişi Yap / Profilimi Doğrula
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                <div>
                  <h3 className="font-bold text-sm text-stone-900">Ailemizde Kim Ne İş Yapar?</h3>
                  <p className="text-[11px] text-stone-500">
                    Meslek veya isim arayarak aile içi uzmanlara ulaşabilirsiniz
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="Meslek veya isim ara (örn: Öğretmen)..."
                    value={professionSearch}
                    onChange={(e) => setProfessionSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-indigo-500"
                  />
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2.5" />
                </div>
              </div>

              {professionGroups.length === 0 ? (
                <div className="text-center py-10 text-xs text-stone-500">
                  Henüz meslek kaydı bulunamadı. Kendi profilinizden <strong>Bilgi Güncelle</strong> diyerek mesleğinizi ekleyebilirsiniz.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {professionGroups.map(group => (
                    <div
                      key={group.label}
                      className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-indigo-950 flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                          {group.label}
                        </span>
                        <span className="text-[10px] font-bold bg-white text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-100">
                          {group.persons.length} kişi
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {group.persons.map(p => (
                          <button
                            key={p.id}
                            onClick={() => onSelectPerson && onSelectPerson(p)}
                            className="px-2.5 py-1 bg-white hover:bg-indigo-50 border border-stone-200 hover:border-indigo-300 rounded-xl text-xs font-semibold text-stone-800 transition-colors"
                          >
                            {p.firstName} {p.lastName}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
      {/* TAB 4: MİRAS & TARİFLER */}
      {subTab === 'heritage' && (
        <FamilyHeritage
          items={heritageItems}
          onSubmitHeritage={onSubmitHeritage}
          claimedPerson={claimedPerson}
        />
      )}

      {/* TAB 5: BİLGİ YARIŞMASI */}
      {subTab === 'quiz' && (
        <FamilyQuiz persons={persons} personsMap={personsMap} />
      )}
    </div>
  );
}
