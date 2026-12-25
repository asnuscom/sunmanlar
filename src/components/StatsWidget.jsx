import React, { useMemo } from 'react';
import { BarChart3, Users, Crown, GitFork, Sparkles } from 'lucide-react';
import { computeFamilyStats } from '../utils/treeStatsHelper';

export default function StatsWidget({ persons, personsMap, onSelectPerson }) {
  const stats = useMemo(() => computeFamilyStats(persons, personsMap), [persons, personsMap]);
  if (!stats) return null;

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-stone-900">Sunmanlar Aile İstatistikleri</h3>
            <p className="text-[11px] text-stone-500">Kuşaklar, en çok verilen isimler ve sülale kolları</p>
          </div>
        </div>
        <span className="text-[11px] font-bold bg-amber-50 text-amber-800 px-2.5 py-1 rounded-full border border-amber-200">
          {stats.maxGen} Kuşak
        </span>
      </div>

      {/* Top Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100">
          <div className="text-[10px] font-semibold text-stone-500">Toplam Birey</div>
          <div className="text-lg font-black text-stone-900 mt-0.5">{stats.total}</div>
        </div>
        <div className="p-3 bg-emerald-50/70 rounded-2xl border border-emerald-100">
          <div className="text-[10px] font-semibold text-emerald-700">Kuşak Derinliği</div>
          <div className="text-lg font-black text-emerald-900 mt-0.5">{stats.maxGen} Nesil</div>
        </div>
        <div className="p-3 bg-amber-50/70 rounded-2xl border border-amber-100 col-span-2">
          <div className="text-[10px] font-semibold text-amber-800 flex items-center gap-1">
            <Crown className="w-3 h-3" /> En Kalabalık Aile Büyüğü
          </div>
          {stats.mostChildrenPerson && (
            <button
              onClick={() => onSelectPerson && onSelectPerson(stats.mostChildrenPerson)}
              className="text-xs font-extrabold text-amber-950 hover:underline mt-1 text-left"
            >
              {stats.mostChildrenPerson.firstName} {stats.mostChildrenPerson.lastName}{' '}
              <span className="font-semibold text-amber-700">
                ({stats.mostChildrenPerson.childrenIds.length} Çocuk)
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Names & Branches */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Top Male Names */}
        <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-2">
          <div className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            En Çok Konulan Erkek İsimleri
          </div>
          <div className="space-y-1.5">
            {stats.topMaleNames.map(([name, count], idx) => (
              <div key={name} className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-700">
                  {idx + 1}. {name}
                </span>
                <span className="text-[11px] font-bold bg-white text-blue-800 px-2 py-0.5 rounded-full border border-blue-100">
                  {count} kişi
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Female Names */}
        <div className="p-4 bg-rose-50/50 rounded-2xl border border-rose-100 space-y-2">
          <div className="text-xs font-bold text-rose-950 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-rose-600" />
            En Çok Konulan Kadın İsimleri
          </div>
          <div className="space-y-1.5">
            {stats.topFemaleNames.map(([name, count], idx) => (
              <div key={name} className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-700">
                  {idx + 1}. {name}
                </span>
                <span className="text-[11px] font-bold bg-white text-rose-800 px-2 py-0.5 rounded-full border border-rose-100">
                  {count} kişi
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Branches Distribution */}
        <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-2">
          <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
            <GitFork className="w-3.5 h-3.5 text-amber-600" />
            Sülale Kollarına Göre Dağılım
          </div>
          <div className="space-y-1.5">
            {stats.topBranches.map(([branchName, count]) => (
              <div key={branchName} className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-700 truncate pr-2">{branchName}</span>
                <span className="text-[11px] font-bold bg-white text-stone-800 px-2 py-0.5 rounded-full border border-stone-200 shrink-0">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
