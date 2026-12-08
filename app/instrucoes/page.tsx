import WhatsAppIcon from '@/components/WhatsAppIcon'
import { getLang } from '@/lib/i18n/server'
import type { Lang } from '@/lib/i18n'

export async function generateMetadata() {
  const lang = await getLang()
  return { title: (lang === 'en' ? 'How to Play' : 'Como Jogar') + ' · Beira F1 Fanatics' }
}

// All the texts of this page, one block per language (the layout below is shared).
const TEXT = {
  pt: {
    title: 'Como Jogar',
    subtitle: 'Guia completo para aderires à liga Beira F1 Fanatics',
    s1: 'Registar na plataforma',
    s1a1: 'Clica em ', s1login: 'Entrar', s1a2: ' no menu e regista-te com o teu email Google ou cria uma conta com email e senha.',
    s1b: 'Após o registo, o administrador activa a tua conta. Receberás um email de boas-vindas quando estiveres activo.',
    s1c: 'Depois de activado, já podes submeter previsões e ver o ranking global.',
    s2: 'As 3 Ligas',
    s2a: 'A Beira F1 Fanatics tem três ligas independentes. Para disputar o ', s2b: 'Triatlo Ranking', s2c: ', deves participar nas três.',
    playName: 'F1 Play Fanatics', playSub: 'Jogado aqui nesta plataforma',
    play1: '15 perguntas sobre o GP: pódio, duelos entre pilotos, Safety Car, DOTD, e mais.',
    play2: 'Máximo de 20 pontos por GP.',
    play3a: 'Prazo: fecha ao início da corrida', play3b: ' — domingo, hora da largada.',
    play4a: 'Vai a ', play4b: 'Previsões', play4c: ' neste site e submete as tuas respostas antes do prazo.',
    fan1: 'Escolhe pilotos e construtores com um orçamento limitado e ganha pontos com os resultados reais.',
    fan2: 'Podes fazer transferências antes de cada GP.',
    fan3a: 'Prazo: fecha ao início do Qualifying', fan3b: ' — normalmente sábado.',
    fan4a: 'Regista-te em ', fan4b: ' e junta-te à liga com o código:',
    leagueCode: 'Código da Liga',
    pre1: 'Prevê os resultados da corrida: top 10, volta rápida, DOTD, e outros.',
    pre2: 'Disponível na app oficial da F1 ou em f1predict.formula1.com.',
    pre4: 'Regista-te e junta-te à liga com o código:',
    s3: 'Triatlo Ranking',
    s3a: 'O ', s3b: 'Triatlo', s3c: ' é o ranking geral que combina as três ligas numa única classificação. Para pontuar basta participar em pelo menos uma liga — mas quanto mais ligas jogares, maior a tua pontuação.',
    s3how: 'Como é calculado:',
    s3n1: 'Os pontos acumulados de cada liga são normalizados — o líder de cada liga vale 100 pontos Triatlo.',
    s3n2: 'A tua pontuação Triatlo é a média dos teus pontos normalizados nas ligas em que participas.',
    s3n3: 'Quem joga as 3 ligas tem mais peso na classificação — por isso vale a pena ser competitivo em todas!',
    tipA: 'Dica:', tipB: ' Participar nas 3 ligas não te penaliza se fores fraco numa — só te penaliza se deixares de jogar e ficares com 0 pontos nessa liga.',
    tieTitle: 'Critério de desempate',
    tieIntro: 'Quando dois ou mais membros têm os mesmos pontos no F1 Play, no Fantasy ou no Predict:',
    tie1: 'Fica à frente quem teve o melhor resultado num único GP nessa liga.',
    tie2: 'Se continuar empatado, conta o 2.º melhor resultado, depois o 3.º, e assim sucessivamente.',
    tie3: 'Se forem todos iguais, os membros partilham o lugar.',
    tieTri: 'No Triatlo, com o mesmo score, fica à frente quem estiver à frente em mais das três ligas.',
    deadlines: 'Resumo dos Prazos',
    startRace: 'Início da Corrida', sunday: 'Domingo · hora da largada',
    startQuali: 'Início do Qualifying', usuallySat: 'Normalmente sábado',
    contact: 'Dúvidas ou Sugestões?',
    contactBody: 'Fala connosco para qualquer questão sobre a liga, as apostas ou para sugerir melhorias à plataforma.',
  },
  en: {
    title: 'How to Play',
    subtitle: 'Complete guide to joining the Beira F1 Fanatics league',
    s1: 'Sign up on the platform',
    s1a1: 'Click ', s1login: 'Log in', s1a2: ' in the menu and sign up with your Google email or create an account with email and password.',
    s1b: 'After signing up, the administrator activates your account. You will receive a welcome email once you are active.',
    s1c: 'Once activated, you can submit predictions and see the global ranking.',
    s2: 'The 3 Leagues',
    s2a: 'Beira F1 Fanatics has three independent leagues. To compete for the ', s2b: 'Triathlon Ranking', s2c: ', you should take part in all three.',
    playName: 'F1 Play Fanatics', playSub: 'Played here on this platform',
    play1: '15 questions about the GP: podium, driver duels, Safety Car, DOTD, and more.',
    play2: 'Maximum of 20 points per GP.',
    play3a: 'Deadline: closes at the start of the race', play3b: ' — Sunday, at lights out.',
    play4a: 'Go to ', play4b: 'Predictions', play4c: ' on this site and submit your answers before the deadline.',
    fan1: 'Pick drivers and constructors on a limited budget and earn points from the real results.',
    fan2: 'You can make transfers before each GP.',
    fan3a: 'Deadline: closes at the start of Qualifying', fan3b: ' — usually Saturday.',
    fan4a: 'Sign up at ', fan4b: ' and join the league with the code:',
    leagueCode: 'League Code',
    pre1: 'Predict the race results: top 10, fastest lap, DOTD, and more.',
    pre2: 'Available in the official F1 app or at f1predict.formula1.com.',
    pre4: 'Sign up and join the league with the code:',
    s3: 'Triathlon Ranking',
    s3a: 'The ', s3b: 'Triathlon', s3c: ' is the overall ranking that combines the three leagues into a single standing. To score you only need to play at least one league — but the more leagues you play, the higher your score.',
    s3how: 'How it is calculated:',
    s3n1: 'The points accumulated in each league are normalised — the leader of each league is worth 100 Triathlon points.',
    s3n2: 'Your Triathlon score is the average of your normalised points in the leagues you take part in.',
    s3n3: 'Whoever plays all 3 leagues weighs more in the standings — so it pays to be competitive in all of them!',
    tipA: 'Tip:', tipB: ' Playing all 3 leagues does not penalise you if you are weak in one — it only penalises you if you stop playing and end up with 0 points in that league.',
    tieTitle: 'Tie-break rule',
    tieIntro: 'When two or more members have the same points in F1 Play, Fantasy or Predict:',
    tie1: 'Whoever has the best single-GP score in that league ranks higher.',
    tie2: 'If still tied, the 2nd best score counts, then the 3rd, and so on.',
    tie3: 'If every score is equal, the members share the place.',
    tieTri: 'In the Triathlon, with the same score, whoever is ahead in more of the three leagues ranks higher.',
    deadlines: 'Deadlines at a Glance',
    startRace: 'Start of the Race', sunday: 'Sunday · at lights out',
    startQuali: 'Start of Qualifying', usuallySat: 'Usually Saturday',
    contact: 'Questions or Suggestions?',
    contactBody: 'Talk to us about anything regarding the league, the picks, or to suggest improvements to the platform.',
  },
} as const satisfies Record<Lang, Record<string, string>>

export default async function InstrucoesPage() {
  const lang = await getLang()
  const c = TEXT[lang]
  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-10">

      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-white">{c.title}</h1>
        <p className="text-gray-400">{c.subtitle}</p>
      </div>

      {/* ── 1. Registar ─────────────────────────────────────── */}
      <section className="bg-f1dark border-l-4 border-f1red rounded-2xl p-6 space-y-4">
        <h2 className="text-xl font-bold text-f1red flex items-center gap-2">
          <span className="bg-f1red text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-black shrink-0">1</span>
          {c.s1}
        </h2>
        <ol className="space-y-3 text-gray-300 text-sm">
          <li className="flex gap-3 items-start">
            <span className="bg-red-500/20 text-f1red rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">①</span>
            <span>{c.s1a1}<a href="/auth/login" className="text-white font-bold underline hover:text-f1red transition-colors">{c.s1login}</a>{c.s1a2}</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="bg-red-500/20 text-f1red rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">②</span>
            {c.s1b}
          </li>
          <li className="flex gap-3 items-start">
            <span className="bg-red-500/20 text-f1red rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">③</span>
            {c.s1c}
          </li>
        </ol>
      </section>

      {/* ── 2. As 3 Ligas ───────────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="bg-gray-600 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-black shrink-0">2</span>
          <h2 className="text-xl font-bold text-white">{c.s2}</h2>
        </div>
        <p className="text-gray-400 text-sm pl-10">
          {c.s2a}<strong className="text-yellow-400">{c.s2b}</strong>{c.s2c}
        </p>

        {/* F1 Play */}
        <div className="bg-f1dark border border-gray-600 border-l-4 border-l-gray-400 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-3">
            <img src="/logos/f1-play.png" alt="F1 Play" className="h-12 w-12 object-contain rounded-xl bg-black p-1" />
            <div>
              <h3 className="font-bold text-white text-lg">{c.playName}</h3>
              <span className="text-xs text-gray-400">{c.playSub}</span>
            </div>
          </div>
          <div className="space-y-2 text-sm text-gray-300 border-t border-gray-700 pt-3">
            <p className="flex gap-2"><span className="text-green-400 shrink-0">✓</span> {c.play1}</p>
            <p className="flex gap-2"><span className="text-green-400 shrink-0">✓</span> {c.play2}</p>
            <p className="flex gap-2 font-semibold"><span className="text-orange-400 shrink-0">⏰</span> <span><strong className="text-orange-300">{c.play3a}</strong>{c.play3b}</span></p>
            <p className="flex gap-2"><span className="text-gray-400 shrink-0">→</span> <span>{c.play4a}<strong className="text-white mx-1">{c.play4b}</strong>{c.play4c}</span></p>
          </div>
        </div>

        {/* F1 Fantasy */}
        <div className="bg-f1dark border border-red-900/50 border-l-4 border-l-red-500 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-3">
            <img src="/logos/f1-fantasy.jpg" alt="F1 Fantasy" className="h-12 w-12 object-contain rounded-xl" />
            <div>
              <h3 className="font-bold text-white text-lg">F1 Fantasy</h3>
              <span className="text-xs text-red-400">fantasy.formula1.com</span>
            </div>
          </div>
          <div className="space-y-2 text-sm text-gray-300 border-t border-red-900/30 pt-3">
            <p className="flex gap-2"><span className="text-green-400 shrink-0">✓</span> {c.fan1}</p>
            <p className="flex gap-2"><span className="text-green-400 shrink-0">✓</span> {c.fan2}</p>
            <p className="flex gap-2 font-semibold"><span className="text-orange-400 shrink-0">⏰</span> <span><strong className="text-orange-300">{c.fan3a}</strong>{c.fan3b}</span></p>
            <p className="flex gap-2"><span className="text-red-400 shrink-0">→</span> <span>{c.fan4a}<strong className="text-white mx-1">fantasy.formula1.com</strong>{c.fan4b}</span></p>
          </div>
          <div className="bg-black/50 border border-red-900/40 rounded-xl px-5 py-3 text-center">
            <span className="text-xs text-gray-400 block mb-1">{c.leagueCode}</span>
            <span className="text-2xl font-black text-yellow-400 tracking-widest">C57XPPKP703</span>
          </div>
        </div>

        {/* F1 Predict */}
        <div className="bg-f1dark border border-green-900/50 border-l-4 border-l-green-500 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-3">
            <img src="/logos/f1-predict.jpg" alt="F1 Predict" className="h-12 w-12 object-contain rounded-xl" />
            <div>
              <h3 className="font-bold text-white text-lg">F1 Predict</h3>
              <span className="text-xs text-green-400">f1predict.formula1.com</span>
            </div>
          </div>
          <div className="space-y-2 text-sm text-gray-300 border-t border-green-900/30 pt-3">
            <p className="flex gap-2"><span className="text-green-400 shrink-0">✓</span> {c.pre1}</p>
            <p className="flex gap-2"><span className="text-green-400 shrink-0">✓</span> {c.pre2}</p>
            <p className="flex gap-2 font-semibold"><span className="text-orange-400 shrink-0">⏰</span> <span><strong className="text-orange-300">{c.fan3a}</strong>{c.fan3b}</span></p>
            <p className="flex gap-2"><span className="text-green-400 shrink-0">→</span> {c.pre4}</p>
          </div>
          <div className="bg-black/50 border border-green-900/40 rounded-xl px-5 py-3 text-center">
            <span className="text-xs text-gray-400 block mb-1">{c.leagueCode}</span>
            <span className="text-2xl font-black text-yellow-400 tracking-widest">C4MIFTXAH05</span>
          </div>
        </div>
      </section>

      {/* ── 3. Triatlo Ranking ──────────────────────────────── */}
      <section className="bg-gradient-to-br from-yellow-900/30 to-f1dark border border-yellow-500/40 border-l-4 border-l-yellow-400 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <span className="bg-yellow-500 text-black rounded-full w-7 h-7 flex items-center justify-center text-sm font-black shrink-0">3</span>
          <h2 className="text-xl font-bold text-yellow-400">{c.s3}</h2>
        </div>
        <p className="text-gray-300 text-sm">
          {c.s3a}<strong className="text-yellow-400">{c.s3b}</strong>{c.s3c}
        </p>
        <div className="space-y-2 border-t border-yellow-800/40 pt-3">
          <h3 className="text-white font-semibold text-sm mb-3">{c.s3how}</h3>
          {[
            { n: '1', text: c.s3n1 },
            { n: '2', text: c.s3n2 },
            { n: '3', text: c.s3n3 },
          ].map(({ n, text }) => (
            <div key={n} className="flex items-start gap-3 bg-black/30 rounded-xl p-3 text-sm text-gray-300">
              <span className="bg-yellow-500 text-black font-black rounded-full w-6 h-6 flex items-center justify-center shrink-0 text-xs">{n}</span>
              <span>{text}</span>
            </div>
          ))}
        </div>
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 text-sm text-yellow-200">
          💡 <strong>{c.tipA}</strong>{c.tipB}
        </div>
      </section>

      {/* ── Desempate ───────────────────────────────────────── */}
      <section id="desempate" className="bg-f1dark border border-f1gray rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-white">⚖️ {c.tieTitle}</h2>
        <p className="text-gray-400 text-sm">{c.tieIntro}</p>
        <ol className="space-y-2 text-sm text-gray-300 list-decimal pl-5">
          <li>{c.tie1}</li>
          <li>{c.tie2}</li>
          <li>{c.tie3}</li>
        </ol>
        <p className="text-gray-400 text-sm border-t border-gray-800 pt-3">{c.tieTri}</p>
      </section>

      {/* ── Resumo dos Prazos ───────────────────────────────── */}
      <section className="bg-f1dark border border-f1gray rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">{c.deadlines}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-center">
          <div className="bg-gray-800/60 border border-gray-600 rounded-xl p-4 space-y-1">
            <img src="/logos/f1-play.png" alt="" className="h-8 w-8 object-contain mx-auto rounded bg-black p-0.5" />
            <div className="font-bold text-white text-sm mt-2">F1 Play</div>
            <div className="text-orange-300 font-semibold text-xs">{c.startRace}</div>
            <div className="text-gray-400 text-xs">{c.sunday}</div>
          </div>
          <div className="bg-red-900/20 border border-red-900/40 rounded-xl p-4 space-y-1">
            <img src="/logos/f1-fantasy.jpg" alt="" className="h-8 w-8 object-contain mx-auto rounded" />
            <div className="font-bold text-white text-sm mt-2">F1 Fantasy</div>
            <div className="text-orange-300 font-semibold text-xs">{c.startQuali}</div>
            <div className="text-gray-400 text-xs">{c.usuallySat}</div>
          </div>
          <div className="bg-green-900/20 border border-green-900/40 rounded-xl p-4 space-y-1">
            <img src="/logos/f1-predict.jpg" alt="" className="h-8 w-8 object-contain mx-auto rounded" />
            <div className="font-bold text-white text-sm mt-2">F1 Predict</div>
            <div className="text-orange-300 font-semibold text-xs">{c.startQuali}</div>
            <div className="text-gray-400 text-xs">{c.usuallySat}</div>
          </div>
        </div>
      </section>

      {/* ── Contacto ────────────────────────────────────────── */}
      <section className="bg-f1dark border border-f1gray rounded-2xl p-6 space-y-4 text-center">
        <h2 className="text-lg font-bold text-white">{c.contact}</h2>
        <p className="text-gray-400 text-sm">
          {c.contactBody}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <a
            href="mailto:info@beiraf1fanatics.com"
            className="flex items-center gap-2 bg-f1gray hover:bg-gray-600 transition-colors text-white rounded-xl px-5 py-3 text-sm font-medium"
          >
            <span className="text-lg">✉️</span>
            info@beiraf1fanatics.com
          </a>
          <a
            href="https://wa.me/258825029170"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-green-700 hover:bg-green-600 transition-colors text-white rounded-xl px-5 py-3 text-sm font-medium"
          >
            <WhatsAppIcon className="w-6 h-6" />
            WhatsApp · +258 82 502 9170
          </a>
        </div>
      </section>

    </main>
  )
}
