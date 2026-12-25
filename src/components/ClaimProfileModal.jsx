import React, { useState, useEffect } from 'react';
import { UserCheck, Search, X, CheckCircle, ShieldCheck, Send, LogIn, LogOut, UserPlus } from 'lucide-react';
import { loginWithEmail, registerWithEmail, loginWithGoogle, logoutAdmin, resetUserPassword } from '../services/firebase';
import { matchesPersonSearch, getParentSummary } from '../utils/textHelper';

export default function ClaimProfileModal({ 
  isOpen, 
  onClose, 
  persons, 
  personsMap = {},
  onClaimRequest,
  currentClaimedPerson,
  onUnclaim,
  currentUser = null,
  currentUserProfile = null
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [requesterName, setRequesterName] = useState('');
  const [requesterEmail, setRequesterEmail] = useState('');
  const [requesterPhone, setRequesterPhone] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Optional member auth state
  const [showAuthBox, setShowAuthBox] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const handleForgotPassword = async () => {
    setAuthError('');
    setAuthNotice('');
    if (!authEmail.trim()) {
      setAuthError('Şifre sıfırlama bağlantısı için önce e-posta adresinizi yazın.');
      return;
    }
    setAuthBusy(true);
    try {
      await resetUserPassword(authEmail);
      setAuthNotice('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
    } catch (err) {
      setAuthError(`Sıfırlama e-postası gönderilemedi: ${err.message}`);
    } finally {
      setAuthBusy(false);
    }
  };

  useEffect(() => {
    if (currentUserProfile) {
      if (!requesterName && currentUserProfile.displayName) setRequesterName(currentUserProfile.displayName);
      if (!requesterEmail && currentUserProfile.email) setRequesterEmail(currentUserProfile.email);
    }
  }, [currentUserProfile]);

  if (!isOpen) return null;

  const handleMemberAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        await registerWithEmail(authEmail, authPassword, authName);
      } else {
        await loginWithEmail(authEmail, authPassword);
      }
      setShowAuthBox(false);
      setAuthPassword('');
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setAuthError('Bu e-posta zaten kayıtlı. Giriş yapmayı deneyin.');
      } else if (err.code === 'auth/weak-password') {
        setAuthError('Şifre en az 6 karakter olmalıdır.');
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setAuthError('E-posta veya şifre hatalı.');
      } else {
        setAuthError(`İşlem başarısız: ${err.message}`);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await loginWithGoogle();
      setShowAuthBox(false);
    } catch (err) {
      setAuthError(`Google ile giriş başarısız: ${err.message}`);
    } finally {
      setAuthBusy(false);
    }
  };

  const searchResults = searchQuery.trim().length >= 2
    ? persons.filter(p => matchesPersonSearch(p, searchQuery)).slice(0, 8)
    : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedPerson || !requesterName) return;

    if (onClaimRequest) {
      onClaimRequest({
        type: 'CLAIM_PROFILE',
        personId: selectedPerson.id,
        personName: `${selectedPerson.firstName} ${selectedPerson.lastName}`,
        requesterUid: currentUser?.uid || null,
        requesterName,
        requesterEmail: requesterEmail || currentUser?.email || '',
        requesterPhone,
        note,
        createdAt: new Date().toISOString()
      });
    }

    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      onClose();
      setSelectedPerson(null);
      setSearchQuery('');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900">Ağaçta Ben Kimim?</h3>
              <p className="text-[11px] text-stone-500">Profilinizi eşleştirin ve akrabalık bağlarınızı görün</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Optional Member Account Banner */}
        <div className="px-5 pt-4">
          {currentUser ? (
            <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="font-bold text-indigo-950 truncate">
                  {currentUserProfile?.displayName || currentUser.email}
                </div>
                <div className="text-[10px] text-indigo-700 truncate">
                  Oturum açık • Onaylandığında profiliniz hesabınıza kalıcı bağlanır
                </div>
              </div>
              <button
                type="button"
                onClick={() => logoutAdmin()}
                className="px-2 py-1 rounded-lg bg-white text-stone-600 hover:text-rose-600 border border-indigo-200 text-[10px] font-bold flex items-center gap-1 shrink-0"
              >
                <LogOut className="w-3 h-3" />
                <span>Çıkış</span>
              </button>
            </div>
          ) : (
            <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] text-stone-600">
                  <strong className="text-stone-800">Üyelik (Opsiyonel):</strong> Hesabınızla giriş yaparsanız profiliniz tüm cihazlarda hesabınıza bağlı kalır.
                </div>
                <button
                  type="button"
                  onClick={() => setShowAuthBox(!showAuthBox)}
                  className="px-2.5 py-1.5 bg-stone-900 text-white rounded-xl text-[11px] font-bold shrink-0 flex items-center gap-1"
                >
                  <LogIn className="w-3 h-3" />
                  <span>{showAuthBox ? 'Gizle' : 'Giriş / Kayıt'}</span>
                </button>
              </div>

              {showAuthBox && (
                <form onSubmit={handleMemberAuth} className="space-y-2 pt-2 border-t border-stone-200">
                  <div className="flex gap-1 bg-stone-200/70 p-0.5 rounded-lg text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className={`flex-1 py-1 rounded-md ${authMode === 'login' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'}`}
                    >
                      Giriş Yap
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('register')}
                      className={`flex-1 py-1 rounded-md ${authMode === 'register' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'}`}
                    >
                      Üye Ol
                    </button>
                  </div>

                  {authMode === 'register' && (
                    <input
                      type="text"
                      required
                      placeholder="Adınız Soyadınız"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-stone-200 rounded-xl outline-none focus:border-amber-500"
                    />
                  )}
                  <input
                    type="email"
                    required
                    placeholder="E-posta adresiniz"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-stone-200 rounded-xl outline-none focus:border-amber-500"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Şifre (en az 6 karakter)"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-stone-200 rounded-xl outline-none focus:border-amber-500"
                  />

                  {authError && (
                    <div className="text-[11px] text-rose-600 font-semibold">{authError}</div>
                  )}
                  {authNotice && (
                    <div className="text-[11px] text-emerald-700 font-semibold">{authNotice}</div>
                  )}

                  {authMode === 'login' && (
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-[10px] font-bold text-amber-700 hover:underline"
                      >
                        Şifremi Unuttum
                      </button>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={authBusy}
                      className="flex-1 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1"
                    >
                      {authMode === 'register' ? <UserPlus className="w-3.5 h-3.5" /> : <LogIn className="w-3.5 h-3.5" />}
                      <span>{authBusy ? 'Bekleyin...' : authMode === 'register' ? 'Kayıt Ol' : 'Giriş Yap'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={handleGoogleLogin}
                      className="px-3 py-2 bg-white hover:bg-stone-100 border border-stone-200 text-stone-800 rounded-xl text-xs font-bold"
                    >
                      Google
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {currentClaimedPerson && (
          <div className="p-4 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <div>
                <span className="text-xs font-bold text-emerald-950 block">Şu An Eşleşmiş Profil:</span>
                <span className="text-xs text-emerald-800 font-semibold">{currentClaimedPerson.firstName} {currentClaimedPerson.lastName}</span>
              </div>
            </div>
            <button
              onClick={onUnclaim}
              className="text-[11px] font-bold text-rose-600 hover:text-rose-800 bg-rose-100/50 hover:bg-rose-100 px-2.5 py-1 rounded-lg transition-colors"
            >
              Bağı Kaldır
            </button>
          </div>
        )}

        {isSubmitted ? (
          <div className="p-8 text-center bg-emerald-50 text-emerald-900">
            <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
            <h4 className="text-base font-bold">Talebiniz Alındı!</h4>
            <p className="text-xs text-emerald-700 mt-1">
              Profil sahiplenme talebiniz yöneticimize iletildi. Onaylandığında profiliniz doğrulanmış olarak işaretlenecektir.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
            
            <p className="text-xs text-stone-600 leading-relaxed">
              Soyağacında kayıtlı olan kendi isminizi bulun. Eşleştikten sonra akrabalık hesaplayıcı otomatik çalışacak ve profil bilgilerinizi düzenleyebileceksiniz.
            </p>

            {/* Kişi Arama */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Ağaçtaki İsminizi Arayın *
              </label>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="İsminizi yazın (örn: Mehmet Sunman)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs p-2.5 pl-8 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-amber-500"
                />
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-3" />
              </div>

              {/* Arama Sonuçları */}
              {searchResults.length > 0 && !selectedPerson && (
                <div className="mt-1 bg-white border border-stone-200 rounded-xl shadow-lg divide-y divide-stone-100 overflow-hidden">
                  {searchResults.map(p => {
                    const parentInfo = getParentSummary(p, personsMap);
                    return (
                      <div
                        key={p.id}
                        onClick={() => {
                          setSelectedPerson(p);
                          setSearchQuery(`${p.firstName} ${p.lastName}`);
                        }}
                        className="p-2.5 hover:bg-amber-50 cursor-pointer flex items-center justify-between gap-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-stone-800 truncate">{p.firstName} {p.lastName}</div>
                          {parentInfo && <div className="text-[10px] text-stone-500 truncate">{parentInfo}</div>}
                        </div>
                        <span className="text-[10px] text-amber-700 font-bold bg-amber-100/60 px-2 py-0.5 rounded-full shrink-0">
                          Bu Benim
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedPerson && (
                <div className="mt-2 p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-950">
                    Seçilen: {selectedPerson.firstName} {selectedPerson.lastName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPerson(null);
                      setSearchQuery('');
                    }}
                    className="text-xs text-stone-500 hover:text-stone-800 font-semibold"
                  >
                    Değiştir
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Gerçek Adınız & Soyadınız *</label>
              <input 
                type="text" 
                required
                placeholder="Örn: Mehmet Sunman"
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Telefon / WhatsApp</label>
                <input 
                  type="text" 
                  placeholder="0532 ..."
                  value={requesterPhone}
                  onChange={(e) => setRequesterPhone(e.target.value)}
                  className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">E-posta</label>
                <input 
                  type="email" 
                  placeholder="ornek@gmail.com"
                  value={requesterEmail}
                  onChange={(e) => setRequesterEmail(e.target.value)}
                  className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Doğrulama Notu (Admin için)</label>
              <textarea 
                rows="2"
                placeholder="Örn: 'Ben Sakarya kolundan Ahmet'in oğluyum.'"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full text-xs p-2.5 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:bg-white focus:border-amber-500"
              />
            </div>

            <button 
              type="submit"
              disabled={!selectedPerson || !requesterName}
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/20 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Sahiplenme Talebini İlet</span>
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
