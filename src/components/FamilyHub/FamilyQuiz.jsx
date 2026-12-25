import React, { useState, useMemo } from 'react';
import { Trophy, RefreshCw, CheckCircle2, XCircle, Sparkles, Share2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { computeFamilyStats } from '../../utils/treeStatsHelper';

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildGeneralQuestions(persons, personsMap) {
  const stats = computeFamilyStats(persons, personsMap);
  if (!stats) return [];

  const pool = [];

  // 1. Kök Ata
  const root = persons.find(p => p.id === 'START');
  if (root) {
    pool.push({
      question: 'Sunmanlar Ailesi soyağacımızın en tepesindeki Kök Ata (1. Kuşak) kimdir?',
      options: shuffleArray([`${root.firstName} ${root.lastName}`, 'Hüseyin Sunman', 'İbrahim Sunman', 'Osman Sunman']),
      correct: `${root.firstName} ${root.lastName}`,
      fact: `Tüm sülale dallarımız ${root.firstName} ${root.lastName} üzerinden günümüze uzanıyor.`
    });
  }

  // 2. En çok konulan erkek ismi
  if (stats.topMaleNames.length >= 4) {
    const winner = stats.topMaleNames[0];
    pool.push({
      question: 'Sunmanlar ailesinde tarihten bugüne en çok konulan erkek ismi hangisidir?',
      options: shuffleArray(stats.topMaleNames.slice(0, 4).map(([name]) => name)),
      correct: winner[0],
      fact: `Ailemizde tam ${winner[1]} kişinin adı ${winner[0]}!`
    });
  }

  // 3. En çok konulan kadın ismi
  if (stats.topFemaleNames.length >= 4) {
    const winner = stats.topFemaleNames[0];
    pool.push({
      question: 'Sunmanlar ailesinde en çok konulan kadın ismi hangisidir?',
      options: shuffleArray(stats.topFemaleNames.slice(0, 4).map(([name]) => name)),
      correct: winner[0],
      fact: `Ailemizde tam ${winner[1]} aile ferdimizin adı ${winner[0]}!`
    });
  }

  // 4. Toplam kişi sayısı
  const totalRounded = Math.floor(stats.total / 100) * 100;
  const totalLabel = `${totalRounded}'den fazla (${stats.total} kişi)`;
  pool.push({
    question: 'Dijital soyağacımızda kayıtlı toplam aile ferdi sayımız yaklaşık kaçtır?',
    options: shuffleArray([totalLabel, '250 civarı', '600 civarı', '3.500 civarı']),
    correct: totalLabel,
    fact: `Soyağacımızda şu an ${stats.total} kayıtlı aile bireyi bulunuyor.`
  });

  // 5. Kuşak sayısı
  const genLabel = `${stats.maxGen} Kuşak`;
  pool.push({
    question: 'Sunmanlar soyağacı toplam kaç kuşak derinliğe sahiptir?',
    options: shuffleArray([
      genLabel,
      `${Math.max(2, stats.maxGen - 3)} Kuşak`,
      `${stats.maxGen + 3} Kuşak`,
      `${stats.maxGen + 6} Kuşak`
    ]),
    correct: genLabel,
    fact: `Kök atamızdan en küçük torunlarımıza kadar tam ${stats.maxGen} kuşak kayıtlı!`
  });

  // 6. En çok çocuklu aile büyüğü
  if (stats.mostChildrenPerson) {
    const p = stats.mostChildrenPerson;
    const correctName = `${p.firstName} ${p.lastName}`;
    const others = persons
      .filter(x => x.id !== p.id && x.firstName && x.firstName.length > 2)
      .slice(0, 20);
    const distractors = shuffleArray(others)
      .slice(0, 3)
      .map(x => `${x.firstName} ${x.lastName}`);
    const uniqueOpts = Array.from(new Set([correctName, ...distractors])).slice(0, 4);
    if (uniqueOpts.length >= 3) {
      pool.push({
        question: `Soyağacında en çok çocuğu kayıtlı olan (${p.childrenIds.length} çocuk) aile büyüğümüz kimdir?`,
        options: shuffleArray(uniqueOpts),
        correct: correctName,
        fact: `${correctName} tam ${p.childrenIds.length} çocukla ailemizin en kalabalık hanesine sahip!`
      });
    }
  }

  // 7. En kalabalık sülale kolu
  if (stats.topBranches.length >= 3) {
    const topBranch = stats.topBranches[0];
    pool.push({
      question: 'Soyağacımızdaki en kalabalık sülale kolu hangisidir?',
      options: shuffleArray(stats.topBranches.slice(0, 4).map(([b]) => b)),
      correct: topBranch[0],
      fact: `${topBranch[0]} tam ${topBranch[1]} kişiyle en kalabalık kolumuz.`
    });
  }

  return shuffleArray(pool).slice(0, 5);
}

export default function FamilyQuiz({ persons, personsMap }) {
  const [gameSeed, setGameSeed] = useState(0);
  const questions = useMemo(() => buildGeneralQuestions(persons, personsMap), [persons, personsMap, gameSeed]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) {
    return <div className="p-8 text-center text-xs text-stone-500">Yarışma soruları hazırlanıyor...</div>;
  }

  const currentQ = questions[currentIdx];

  const handleChoose = (opt) => {
    if (selectedOption !== null) return;
    setSelectedOption(opt);
    if (opt === currentQ.correct) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
      if (score >= Math.ceil(questions.length * 0.6)) {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      }
    }
  };

  const handleRestart = () => {
    setGameSeed(prev => prev + 1);
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const getRank = () => {
    if (score === questions.length) return { title: 'Çınar Bilgesi 🏆', desc: 'Sunmanlar tarihini avucunun içi gibi biliyorsun!' };
    if (score >= 3) return { title: 'Sıkı Sunmanlı 🌿', desc: 'Aile tarihine hakimsin, tebrikler!' };
    return { title: 'Meraklı Kuzen 😄', desc: 'Bayramda büyüklerle biraz daha sohbet ve çay zamanı!' };
  };

  const handleShareScore = () => {
    const rank = getRank();
    const text = `Sunmanlar Ailesi Bilgi Yarışması'nda ${questions.length} sorudan ${score} doğru yaptım! Rütbem: ${rank.title} — Sen de dene: ${window.location.origin}${window.location.pathname}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-7 border border-stone-200 shadow-sm max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-sm text-stone-900">Sunmanlar Bilgi Yarışması</h3>
            <p className="text-[11px] text-stone-500">Genel aile bilgini eğlencesine test et!</p>
          </div>
        </div>
        {!finished && (
          <span className="text-xs font-extrabold bg-amber-50 text-amber-800 px-3 py-1 rounded-full border border-amber-200">
            Soru {currentIdx + 1} / {questions.length}
          </span>
        )}
      </div>

      {finished ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-500 to-amber-300 text-white flex items-center justify-center mx-auto shadow-lg text-2xl font-black">
            {score}/{questions.length}
          </div>
          <div>
            <h4 className="text-lg font-black text-stone-900">{getRank().title}</h4>
            <p className="text-xs text-stone-600 mt-1">{getRank().desc}</p>
          </div>

          <div className="flex items-center justify-center gap-2 pt-2 flex-wrap">
            <button
              onClick={handleShareScore}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Skorunu WhatsApp'ta Paylaş</span>
            </button>
            <button
              onClick={handleRestart}
              className="px-4 py-2.5 bg-stone-900 hover:bg-black text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Tekrar Oyna</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-sm sm:text-base font-extrabold text-stone-900 leading-snug">
            {currentQ.question}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQ.options.map(opt => {
              const isChosen = selectedOption === opt;
              const isCorrect = opt === currentQ.correct;
              let btnClass = 'bg-stone-50 hover:bg-amber-50 border-stone-200 hover:border-amber-300 text-stone-800';
              if (selectedOption !== null) {
                if (isCorrect) {
                  btnClass = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-500/20';
                } else if (isChosen && !isCorrect) {
                  btnClass = 'bg-rose-50 border-rose-400 text-rose-900';
                } else {
                  btnClass = 'bg-stone-50 border-stone-200 text-stone-400 opacity-60';
                }
              }

              return (
                <button
                  key={opt}
                  onClick={() => handleChoose(opt)}
                  disabled={selectedOption !== null}
                  className={`p-3.5 rounded-2xl border-2 text-left text-xs font-bold transition-all flex items-center justify-between gap-2 ${btnClass}`}
                >
                  <span>{opt}</span>
                  {selectedOption !== null && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  {selectedOption !== null && isChosen && !isCorrect && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-150">
              <div className="text-xs text-amber-950 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{currentQ.fact}</span>
              </div>
              <button
                onClick={handleNext}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shrink-0"
              >
                {currentIdx + 1 < questions.length ? 'Sonraki Soru →' : 'Sonucu Gör'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
