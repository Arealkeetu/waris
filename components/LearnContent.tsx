'use client'

import { useState } from 'react'
import { useLang } from '../lib/LangContext'
import Disclaimer from './Disclaimer'

interface FaqItem {
  icon: string
  qEn: string
  qMs: string
  misconceptionEn?: string
  misconceptionMs?: string
  aEn: string
  aMs: string
}

const faqs: FaqItem[] = [
  {
    icon: '👶',
    qEn: 'Is it true that daughters always get less than sons?',
    qMs: 'Adakah benar anak perempuan sentiasa mendapat kurang daripada anak lelaki?',
    misconceptionEn: 'Misconception: "Daughters are treated unfairly."',
    misconceptionMs: 'Ketidakfahaman: "Anak perempuan diperlakukan tidak adil."',
    aEn: 'In raw share numbers a son receives twice a daughter\'s portion (Quran 4:11). But in Islamic tradition the man is generally expected to carry family financial duties — supporting his wife, children, and often unmarried sisters and his parents — while a daughter\'s inheritance, her salary and her husband\'s support remain entirely her own. So over a lifetime the "smaller share" often carries fewer obligations. Also note: if there is ONLY one daughter and no son, she takes half the estate; two or more daughters share two-thirds; and if there are no other heirs at all, daughters can take the entire residue in many family structures.',
    aMs: 'Dari segi nisbah, anak lelaki menerima dua kali bahagian anak perempuan (Quran 4:11). Namun dalam tradisi Islam, lelaki secara amnya ditanggungjawab untuk memikul tanggungjawab kewangan keluarga — menyara isteri, anak-anak, adik-beradik perempuan yang belum berkahwin dan ibu bapa — manakala harta pusaka anak perempuan, gajinya dan tanggungan suaminya kekal sepenuhnya miliknya. Jadi dari keseluruhan hayat, "bahagian lebih kecil" itu selalunya datang dengan tanggungjawab yang lebih ringan. Juga perlu diingat: jika hanya ada SATU anak perempuan tanpa anak lelaki, beliau menerima separuh harta pusaka; dua atau lebih anak perempuan berkongsi dua pertiga; dan dalam banyak struktur keluarga, anak perempuan boleh menerima keseluruhan baki jika tiada waris lain.',
  },
  {
    icon: '📝',
    qEn: 'Can I just write a will to give everything to whoever I want?',
    qMs: 'Bolehkah saya menulis wasiat untuk memberi semua harta kepada sesiapa yang saya mahu?',
    misconceptionEn: 'Misconception: "A wasiat overrides faraid completely."',
    misconceptionMs: 'Ketidakfahaman: "Wasiat membatalkan faraid sepenuhnya."',
    aEn: 'No. A wasiat can only cover up to one-third (1/3) of your net estate, and a bequest to a legal heir is not valid unless the other heirs consent after your death. The remaining two-thirds must be distributed according to faraid regardless of what the will says. Faraid is fixed by the Quran and Sunnah — a will is a tool for the extra third (e.g. charity, distant relatives who inherit nothing by faraid), not a replacement for it.',
    aMs: 'Tidak. Wasiat hanya boleh meliputi sehingga satu pertiga (1/3) daripada harta pusaka bersih anda, dan wasiat kepada waris yang sah tidak sah melainkan waris lain bersetuju selepas kematian anda. Dua pertiga yang selebihnya mesti diagihkan mengikut faraid tanpa mengira apa yang dinyatakan dalam wasiat. Faraid ditetapkan oleh Quran dan Sunnah — wasiat adalah alat untuk pertiga tambahan (contohnya amal jariah atau saudara jauh yang tidak menerima bahagian faraid), bukan penggantinya.',
  },
  {
    icon: '🏦',
    qEn: 'My EPF has a nomination, so my family will automatically get it — right?',
    qMs: 'KWSP saya ada penama, jadi keluarga saya akan terima secara automatik — betul?',
    misconceptionEn: 'Misconception: "A nominee owns the EPF money outright."',
    misconceptionMs: 'Ketidakfahaman: "Penama memiliki wang KWSP sepenuhnya."',
    aEn: 'For Muslim members, no. The nominee acts as an administrator (wasi) who receives the savings but must distribute them to the heirs according to faraid. For non-Muslims the nominee receives it outright. Also: without any nomination, balances up to RM25,000 are paid directly to family, and above that a letter from the court or Amanah Raya Berhad is required. A Muslim nomination also lapses if no claim is made within one year of death.',
    aMs: 'Bagi ahli Islam, tidak. Penama bertindak sebagai pentadbir (wasi) yang menerima simpanan tetapi mesti mengagihkannya kepada waris mengikut faraid. Bagi bukan Islam, penama menerimanya secara terus. Juga: tanpa penama, baki sehingga RM25,000 dibayar terus kepada keluarga, dan melebihi itu diperlukan surat daripada mahkamah atau Amanah Raya Berhad. Penamaan orang Islam juga luput jika tiada tuntutan dibuat dalam tempoh satu tahun selepas kematian.',
  },
  {
    icon: '🏡',
    qEn: 'The family house automatically goes to the eldest son?',
    qMs: 'Rumah keluarga secara automatik pergi kepada anak lelaki sulung?',
    misconceptionEn: 'Misconception: "Primogeniture — the eldest child inherits the family home."',
    misconceptionMs: 'Ketidakfahaman: "Anak sulung mewarisi rumah keluarga."',
    aEn: 'There is no primogeniture in faraid — no heir is privileged by birth order or gender when it comes to fixed shares. The house is an asset like any other: it is divided into the exact fractions each heir is entitled to (unless it was validly given away by hibah during the deceased\'s lifetime). If heirs cannot agree on living arrangements, the house can be sold and proceeds split, or one heir can buy out the others. The surviving spouse\'s harta sepencarian (jointly acquired property) claim is settled first, before faraid division.',
    aMs: 'Tiada konsep anak sulung dalam faraid — tiada waris diutamakan kerana susunan kelahiran atau jantina dalam bahagian tetap. Rumah adalah aset seperti aset lain: ia dibahagikan kepada pecahan tepat yang berhak diterima setiap waris (melainkan ia telah diberikan secara sah melalui hibah semasa hayat si mati). Jika waris tidak dapat bersetuju, rumah boleh dijual dan hasilnya dibahagikan, atau satu waris boleh menebus bahagian yang lain. Tuntutan harta sepencarian pasangan yang masih hidup diselesaikan terlebih dahulu sebelum pembahagian faraid.',
  },
  {
    icon: '🎁',
    qEn: 'I told my son years ago "this land is yours" — isn\'t that hibah?',
    qMs: 'Saya sudah beritahu anak saya dahulu "tanah ini milik awak" — bukankah itu hibah?',
    misconceptionEn: 'Misconception: "A verbal promise is enough for hibah."',
    misconceptionMs: 'Ketidakfahaman: "Janji lisan sudah cukup untuk hibah."',
    aEn: 'No — words alone are not hibah. A valid hibah requires actual delivery of possession (qabd) during the giver\'s lifetime: the recipient must actually take control of the asset. For land, registration at the Land Office is the practical proof. A promise, even written, without delivery means the asset stays in the estate and will be divided by faraid. This is one of the most common causes of family disputes in Malaysian Syariah courts.',
    aMs: 'Tidak — pertuturan sahaja bukan hibah. Hibah yang sah memerlukan penyerahan hak milik secara sebenar (qabd) semasa hayat pemberi: penerima mesti benar-benar mengambil alih aset itu. Bagi tanah, pendaftaran di Pejabat Tanah ialah bukti praktikal. Janji, walaupun bertulis, tanpa penyerahan bermakna aset itu kekal dalam harta pusaka dan akan dibahagikan mengikut faraid. Ini antara punca paling biasa pertikaian keluarga di mahkamah Syariah Malaysia.',
  },
  {
    icon: '⚖️',
    qEn: 'Once we have the Sijil Faraid, can we transfer the land and bank money?',
    qMs: 'Selepas dapat Sijil Faraid, bolehkah kami pindahkan tanah dan wang bank?',
    misconceptionEn: 'Misconception: "The Sijil Faraid gives authority to distribute the estate."',
    misconceptionMs: 'Ketidakfahaman: "Sijil Faraid memberi kuasa untuk mengagihkan harta pusaka."',
    aEn: 'No. The Sijil Faraid only certifies WHO the heirs are and their faraid shares. It does not give anyone authority to deal with the assets. To actually transfer land, close bank accounts or sell property, you need a separate administration route: the Land Office/JKPTG for small estates (any property up to RM5 million), Amanah Raya Berhad, or the High Court for larger or contested estates.',
    aMs: 'Tidak. Sijil Faraid hanya mengesahkan SIAPA warisnya dan bahagian faraid masing-masing. Ia tidak memberi kuasa kepada sesiapa untuk berurusan dengan aset. Untuk memindahkan tanah, menutup akaun bank atau menjual harta, anda memerlukan laluan pentadbiran yang berasingan: Pejabat Tanah/JKPTG bagi harta pusaka kecil (semua jenis harta sehingga RM5 juta), Amanah Raya Berhad, atau Mahkamah Tinggi untuk harta besar atau dipertikaikan.',
  },
  {
    icon: '💼',
    qEn: 'Do debts and funeral costs come out of the heirs\' pockets?',
    qMs: 'Adakah hutang dan kos pengebumian ditanggung daripada poket waris?',
    misconceptionEn: 'Misconception: "Heirs must personally pay the deceased\'s debts."',
    misconceptionMs: 'Ketidakfahaman: "Waris mesti bayar hutang si mati secara peribadi."',
    aEn: 'No — heirs never inherit the debts personally. The order is: funeral costs first, then debts, then the wasiat (max 1/3), then faraid on what remains. If the estate is not enough to cover the debts, the debts are simply written off — no heir owes anything from their own wealth. What heirs must NOT do is distribute the assets before settling debts and funeral costs.',
    aMs: 'Tidak — waris tidak pernah mewarisi hutang secara peribadi. Turutannya: kos pengebumian dahulu, kemudian hutang, kemudian wasiat (maksimum 1/3), kemudian faraid ke atas baki. Jika harta pusaka tidak cukup untuk menampung hutang, hutang itu dihapuskan — tiada waris berhutang daripada harta sendiri. Yang TIDAK boleh dilakukan oleh waris ialah mengagihkan aset sebelum menyelesaikan hutang dan kos pengebumian.',
  },
  {
    icon: '👨‍👩‍👧',
    qEn: 'Does the wife\'s family or the husband\'s family get a share?',
    qMs: 'Adakah keluarga isteri atau keluarga suami mendapat bahagian?',
    misconceptionEn: 'Misconception: "In-laws automatically inherit."',
    misconceptionMs: 'Ketidakfahaman: "Mertua secara automatik mewarisi."',
    aEn: 'Parents of the deceased do inherit (1/6 each when there are children, more otherwise) — but parents-in-law do not. A deceased man\'s estate goes to his wife, children and his OWN parents first; his in-laws are not heirs unless designated by wasiat (within the 1/3 limit). The same applies in reverse for a deceased woman. Grandchildren also do not inherit if their parent (the child of the deceased) is still alive — the parent takes the share.',
    aMs: 'Ibu bapa si mati mewarisi (1/6 setiap satu jika ada anak, lebih jika tiada) — tetapi ibu bapa mertua tidak. Harta pusaka seorang lelaki akan diterima oleh isteri, anak-anak dan IBU BAPA kandungnya dahulu; mertua bukan waris melainkan ditetapkan melalui wasiat (dalam had 1/3). Perkara yang sama berlaku sebaliknya bagi seorang wanita. Cucu juga tidak mewarisi jika ibu bapa mereka (anak si mati) masih hidup — ibu bapa itulah yang mengambil bahagian tersebut.',
  },
  {
    icon: '🤝',
    qEn: 'What is hibah amanah that companies like Amanah Raya and As-Salihin offer?',
    qMs: 'Apakah hibah amanah yang ditawarkan oleh syarikat seperti Amanah Raya dan As-Salihin?',
    aEn: 'Hibah amanah is a trust-based arrangement: you transfer the asset to a trustee company during your lifetime, and they hold and pass it to your chosen beneficiaries at your death — bypassing faraid for that asset. It is lawful and widely practiced in Malaysia, but be aware it differs from classical hibah (where ownership passes immediately to the donee). Because the beneficiaries are fixed and the asset leaves the estate, it can disadvantage other heirs if not done carefully — get advice before committing, and make sure it genuinely reflects your intention.',
    aMs: 'Hibah amanah ialah pengaturan berasaskan amanah: anda memindahkan aset kepada syarikat pemegang amanah semasa hayat anda, dan mereka menyimpan serta menyerahkannya kepada penerima pilihan anda selepas kematian anda — memintas faraid untuk aset tersebut. Ia sah dan diamalkan secara meluas di Malaysia, tetapi sedar bahawa ia berbeza daripada hibah klasik (di mana pemilikan berpindah serta-merta kepada penerima). Oleh kerana penerima ditetapkan dan aset keluar dari harta pusaka, ia boleh menjejaskan waris lain jika tidak dilakukan dengan teliti — dapatkan nasihat sebelum komited, dan pastikan ia benar-benar mencerminkan niat anda.',
  },
]

export default function LearnContent() {
  const { t, lang } = useLang()
  const l = t.learn

  const [open, setOpen] = useState<number | null>(0)

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>{l.title}</h1>
      <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>{l.subtitle}</p>

      <div style={{ marginTop: '1.5rem' }}>
        {faqs.map((f, i) => {
          const isOpen = open === i
          return (
            <div
              key={i}
              style={{
                background: 'var(--card)',
                border: `1px solid ${isOpen ? 'var(--green-light)' : 'var(--border)'}`,
                borderRadius: 10,
                marginBottom: 10,
                overflow: 'hidden',
              }}
            >
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                  padding: '14px 16px', background: 'none', border: 'none',
                  cursor: 'pointer', textAlign: 'left',
                }}
              >
                <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>{f.icon}</span>
                <span style={{ flex: 1, fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)', lineHeight: 1.4 }}>
                  {lang === 'en' ? f.qEn : f.qMs}
                </span>
                <span style={{
                  color: 'var(--green-mid)', fontWeight: 700, fontSize: '1.1rem',
                  transform: isOpen ? 'rotate(45deg)' : 'none', transition: 'transform 0.2s',
                }}>+</span>
              </button>

              {isOpen && (
                <div className="slide-in" style={{ padding: '0 16px 16px 52px' }}>
                  {(lang === 'en' ? f.misconceptionEn : f.misconceptionMs) && (
                    <div style={{
                      background: '#FFF3E0', border: '1px solid #F0A000', borderRadius: 8,
                      padding: '8px 12px', fontSize: '0.85rem', color: '#5A3800',
                      marginBottom: 10, fontWeight: 600,
                    }}>
                      ⚠️ {lang === 'en' ? f.misconceptionEn : f.misconceptionMs}
                    </div>
                  )}
                  <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.65, color: 'var(--text)' }}>
                    {lang === 'en' ? f.aEn : f.aMs}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <Disclaimer />
    </div>
  )
}
