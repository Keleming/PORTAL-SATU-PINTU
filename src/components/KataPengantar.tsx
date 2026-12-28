import React, { useEffect, useState } from 'react';
import { UserCheck } from 'lucide-react';
import { DEFAULT_SEKWAN_PHOTO } from '../constants/defaults';

interface KataPengantarProps {
  secretaryName: string;
  secretaryTitle: string;
  photoUrl: string;
}

export const KataPengantar: React.FC<KataPengantarProps> = ({
  secretaryName,
  secretaryTitle,
  photoUrl,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photoUrl]);

  const activeSrc = photoUrl.trim() || DEFAULT_SEKWAN_PHOTO;

  return (
    <section
      id="sambutan"
      aria-labelledby="kata-pengantar-heading"
      className="rounded-xl bg-white/92 backdrop-blur-sm border border-stone-200/90 shadow-[0_10px_34px_-18px_rgba(15,23,42,0.14)] overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Sisi Kiri: Bingkai Foto Resmi Sekretaris DPRD */}
        <div className="lg:col-span-4 bg-gradient-to-b from-[#EFECE3]/85 to-[#FAF9F5]/85 border-b lg:border-b-0 lg:border-r border-stone-200/90 p-6 sm:p-8 flex flex-col justify-between">
          <div className="relative aspect-[3/4] w-full max-w-[280px] mx-auto lg:max-w-none overflow-hidden rounded-2xl border border-amber-500/35 bg-[#0F172A] shadow-md ring-1 ring-slate-900/5">
            {!imgFailed ? (
              <>
                <img
                  src={activeSrc}
                  alt={`Foto Resmi ${secretaryName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/15 rounded-2xl"
                />
              </>
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#0F172A] to-[#1E293B] flex flex-col items-center justify-center p-6 text-center text-slate-200">
                <UserCheck className="h-14 w-14 text-amber-400 mb-3" aria-hidden="true" />
                <span className="text-sm font-medium">{secretaryName}</span>
                <span className="text-xs text-slate-400 mt-1">{secretaryTitle}</span>
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200/80 text-center lg:text-left">
            <div className="text-base font-semibold text-[#0F172A]">{secretaryName}</div>
            <div className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {secretaryTitle}
            </div>
          </div>
        </div>

        {/* Sisi Kanan: Teks Kata Pengantar Resmi */}
        <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
          <div className="space-y-5 max-w-prose">
            <div className="space-y-1.5 pb-4 border-b border-slate-200">
              <p className="text-xs font-medium text-amber-700 tracking-wide">
                Sambutan Resmi Sekretaris DPRD Kabupaten Jembrana
              </p>
              <h2
                id="kata-pengantar-heading"
                className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F172A]"
              >
                Kata Pengantar
              </h2>
            </div>

            <blockquote className="space-y-4 text-[15px] sm:text-base text-slate-700 leading-[1.75] italic font-serif">
              <p>
                &ldquo;Om Swastyastu, Assalamu&rsquo;alaikum Warahmatullahi Wabarakatuh, Salam
                Sejahtera bagi kita semua.
              </p>
              <p>
                Selamat datang di Portal Terpadu Satu Pintu Sekretariat DPRD Kabupaten Jembrana.
                Kehadiran portal terintegrasi ini merupakan wujud nyata komitmen kami dalam
                mendukung transformasi digital, tata kelola administrasi yang modern, serta
                peningkatan kualitas pelayanan kesekretariatan bagi Pimpinan dan Anggota DPRD.
              </p>
              <p>
                Melalui satu pintu akses digital, seluruh layanan utama mulai dari penyusunan
                E-Risalah persidangan, administrasi kepegawaian SIMPEG, pengelolaan perjalanan
                dinas SPPD, hingga pencatatan Buku Tamu dapat diakses secara lebih cepat, tertib,
                dan akuntabel. Semoga sinergi dan kinerja seluruh jajaran Sekretariat DPRD
                Kabupaten Jembrana semakin optimal dalam mendukung tugas-tugas kedewanan.
              </p>
              <p>Om Shanti, Shanti, Shanti, Om.&rdquo;</p>
            </blockquote>

            <div className="pt-3 border-t border-slate-100 text-sm text-slate-700">
              <span className="text-slate-400 mr-2">&mdash;</span>
              <strong className="font-semibold text-[#0F172A]">{secretaryName}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
