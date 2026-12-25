import React, { useState } from 'react';
import { Utensils, BookOpen, Plus, X, Send, CheckCircle, ShieldCheck, Heart } from 'lucide-react';

export const INITIAL_HERITAGE_ITEMS = [
  {
    id: 'heritage_1',
    type: 'recipe', // recipe | tradition
    title: 'Büyükannenin Bayram El Açması Böreği',
    fromElder: 'Rabia Nine Hatırası',
    authorName: 'Sunmanlar Arşivi',
    ingredients: '5 su bardağı un, 1 su bardağı yoğurt, 1 çay bardağı sıvı yağ, köy peyniri, tereyağı',
    content: 'Hamur yumuşacık yoğrulup bezeler halinde dinlendirilir. İncecik açılan yufkaların arasına eritilmiş köy tereyağı sürülür, odun fırınında veya ağır ateşte nar gibi kızarana kadar pişirilir.',
    date: 'Aile Arşivi'
  },
  {
    id: 'heritage_2',
    type: 'tradition',
    title: 'Bayram Sabahı Büyüklerin Elini Öpme & Kahvaltı Sofrası',
    fromElder: 'Ali Ağa Kolu Geleneği',
    authorName: 'Sunmanlar Arşivi',
    ingredients: '',
    content: 'Bayram namazından çıkan tüm erkekler önce köy konağında toplanır, ardından en büyük dedenin evinde tüm çocuk ve torunların bir araya geldiği uzun kahvaltı sofrası kurulurdu. En küçük torundan başlayarak harçlık verilirdi.',
    date: 'Aile Arşivi'
  },
  {
    id: 'heritage_3',
    type: 'tradition',
    title: 'Sülale İçi Lakapların Hikayesi',
    fromElder: 'Tarihi Anekdot',
    authorName: 'Sunmanlar Arşivi',
    ingredients: '',
    content: 'Soyadı kanunundan önce aile büyükleri meslekleri, memleketleri veya karakter özellikleriyle anılırdı ("Laz Osman", "Ali Ağa", "Hasan Efendi" gibi). Bu lakaplar bugün bile dalları ayırt etmemizi sağlayan en sıcak hafızamızdır.',
    date: 'Aile Arşivi'
  }
];

export default function FamilyHeritage({ items = [], onSubmitHeritage, claimedPerson }) {
  const [filter, setFilter] = useState('ALL'); // ALL | recipe | tradition
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    type: 'recipe',
    title: '',
    fromElder: '',
    ingredients: '',
    content: '',
    authorName: claimedPerson ? `${claimedPerson.firstName} ${claimedPerson.lastName}` : ''
  });

  const displayList = items.length > 0 ? items : INITIAL_HERITAGE_ITEMS;
  const filtered = displayList.filter(item => filter === 'ALL' || item.type === filter);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;
    if (onSubmitHeritage) {
      onSubmitHeritage({
        ...form,
        id: `heritage_${Date.now()}`,
        authorName: form.authorName || 'Bir Aile Üyesi',
        date: 'Yeni'
      });
    }
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setIsModalOpen(false);
      setForm({
        type: 'recipe',
        title: '',
        fromElder: '',
        ingredients: '',
        content: '',
        authorName: claimedPerson ? `${claimedPerson.firstName} ${claimedPerson.lastName}` : ''
      });
    }, 1800);
  };

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-black text-base text-stone-900 flex items-center gap-2">
            <Utensils className="w-5 h-5 text-amber-600" />
            Büyükanneden Kalanlar — Tarifler & Köy Gelenekleri
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Kaybolmaya yüz tutmuş aile yemek tarifleri, yöresel deyimler ve köy adetlerimiz
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tarif / Gelenek Ekle</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2">
        {[
          { id: 'ALL', label: 'Tümü' },
          { id: 'recipe', label: '🍲 Aile Tarifleri' },
          { id: 'tradition', label: '📜 Gelenek & Deyimler' }
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              filter === f.id
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(item => (
          <div
            key={item.id}
            className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs hover:border-amber-300 transition-colors flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                  item.type === 'recipe'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : 'bg-stone-100 text-stone-700 border border-stone-200'
                }`}>
                  {item.type === 'recipe' ? '🍲 Aile Tarifi' : '📜 Gelenek / Anı'}
                </span>
                {item.fromElder && (
                  <span className="text-[11px] font-semibold text-amber-700 italic">
                    {item.fromElder}
                  </span>
                )}
              </div>

              <h4 className="font-extrabold text-sm text-stone-900">{item.title}</h4>

              {item.ingredients && (
                <div className="p-2.5 bg-amber-50/60 rounded-xl border border-amber-100 text-[11px] text-amber-950">
                  <strong className="block text-[10px] uppercase tracking-wider text-amber-800 mb-0.5">Malzemeler:</strong>
                  {item.ingredients}
                </div>
              )}

              <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-line">
                {item.content}
              </p>
            </div>

            <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400">
              <span>Paylaşan: <strong className="text-stone-600">{item.authorName}</strong></span>
              <span>{item.date}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-600" />
                Yeni Aile Tarifi veya Gelenek Paylaş
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500">
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitted ? (
              <div className="p-8 text-center bg-emerald-50 text-emerald-900">
                <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                <h4 className="text-base font-bold">Paylaşımınız Alındı!</h4>
                <p className="text-xs text-emerald-700 mt-1">
                  Yönetici onayının ardından Büyükanneden Kalanlar köşesinde yayınlanacaktır.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto">
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>Eklediğiniz tarifler ve gelenekler <strong>admin / moderatör onayından sonra</strong> yayınlanır.</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Tür</label>
                    <select
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                      className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none"
                    >
                      <option value="recipe">🍲 Aile Yemek Tarifi</option>
                      <option value="tradition">📜 Köy Geleneği / Deyim</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Kimden Kaldı?</label>
                    <input
                      type="text"
                      placeholder="Örn: Ayşe Babaanne"
                      value={form.fromElder}
                      onChange={(e) => setForm({ ...form, fromElder: e.target.value })}
                      className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Başlık *</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Köy Fırınında Mısır Ekmeği"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-amber-500"
                  />
                </div>

                {form.type === 'recipe' && (
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Malzemeler</label>
                    <input
                      type="text"
                      placeholder="Örn: Un, yoğurt, tereyağı..."
                      value={form.ingredients}
                      onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                      className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-amber-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {form.type === 'recipe' ? 'Yapılışı & Püf Noktaları *' : 'Hikayesi / Geleneğin Detayı *'}
                  </label>
                  <textarea
                    rows="4"
                    required
                    placeholder="Detayları buraya yazabilirsiniz..."
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Adınız Soyadınız</label>
                  <input
                    type="text"
                    placeholder="Örn: Zeynep Sunman"
                    value={form.authorName}
                    onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                    className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Onaya Gönder</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
