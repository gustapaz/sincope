import { render } from "solid-js/web";
import { createSignal, onMount, onCleanup, For, Show } from "solid-js";
import {
  MODES,
  PADS,
  createGame,
  start,
  phrase,
  answer,
  reversed,
  listeningDone,
  hit,
  advance,
  repeat,
  pause,
  resume,
  readSave,
  record,
  normalizeSeed,
} from "./game.ts";
import type { Mode, Game, Save } from "./game.ts";
import { SequencePlayer } from "./player.ts";
import { Waves } from "./waves.ts";
import { Instrument } from "./audio.ts";
import "./style.css";
const KEY = "sincope.save.v1";
function load(): Save {
  try {
    return readSave(localStorage.getItem(KEY));
  } catch {
    return readSave(null);
  }
}
function App() {
  const [game, setGame] = createSignal(createGame());
  const [save, setSave] = createSignal(load());
  const [active, setActive] = createSignal<number | null>(null);
  const [announcement, setAnnouncement] = createSignal(
    "Cinco timbres. Uma memória. Experimente as teclas ou comece.",
  );
  const [seed, setSeed] = createSignal("6143");
  const [help, setHelp] = createSignal(false);
  let field!: HTMLDivElement,
    canvas!: HTMLCanvasElement,
    dialog!: HTMLDialogElement;
  let waves: Waves | undefined,
    resetNote: ReturnType<typeof setTimeout> | undefined;
  const player = new SequencePlayer(),
    audio = new Instrument();
  let recorded = false;
  const motion = () =>
    save().reduced || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const persist = (next: Save) => {
    setSave(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* Persistence optional. */
    }
  };
  const playing = () => !["ready", "won", "lost"].includes(game().phase);
  const stop = () => {
    player.cancel();
    clearTimeout(resetNote);
    setActive(null);
    audio.stop();
    waves?.stop();
  };
  const flash = (pad: number) => {
    setActive(pad);
    waves?.pulse(pad);
    if (save().sound) audio.note(pad);
  };
  const listen = (state: Game) => {
    stop();
    setGame(state);
    setAnnouncement("Prepare os ouvidos e os olhos.");
    player.play(
      phrase(state),
      MODES[state.mode].interval,
      (pad, i) => {
        setActive(pad);
        if (pad !== null) {
          flash(pad);
          setAnnouncement(
            `Ouça ${i + 1} de ${phrase(state).length}: ${PADS[pad].name}, tecla ${pad + 1}.`,
          );
        }
      },
      () => {
        setActive(null);
        setGame(listeningDone(game()));
        setAnnouncement(
          reversed(game())
            ? "Sua vez. Responda do fim para o início."
            : "Sua vez. Responda na mesma ordem.",
        );
        field.focus({ preventScroll: true });
      },
    );
  };
  const reset = (mode = game().mode) => {
    stop();
    recorded = false;
    setGame(createGame(mode, normalizeSeed(Number(seed()))));
    setAnnouncement("Nova sessão preparada. Os recordes foram mantidos.");
  };
  const press = (pad: number) => {
    if (game().phase === "ready") {
      flash(pad);
      clearTimeout(resetNote);
      resetNote = setTimeout(() => setActive(null), 220);
      return;
    }
    if (game().phase !== "input" || dialog.open) return;
    flash(pad);
    clearTimeout(resetNote);
    resetNote = setTimeout(() => setActive(null), 180);
    const before = game(),
      next = hit(before, pad);
    setGame(next);
    if (next.errors > before.errors) {
      stop();
      setAnnouncement(
        next.phase === "lost"
          ? "Três erros. A sessão terminou."
          : "Nota fora da frase. Respire e ouça a mesma frase novamente.",
      );
    } else if (next.phase === "won") {
      setAnnouncement("Sessão concluída. Todas as frases foram devolvidas.");
      if (!recorded) {
        persist(record(save(), next));
        recorded = true;
      }
    } else if (next.phase === "between")
      setAnnouncement("Frase perfeita na memória. Pronto para mais uma?");
    else
      setAnnouncement(
        `${next.progress} de ${answer(next).length} notas respondidas.`,
      );
  };
  const primary = () => {
    const g = game();
    if (g.phase === "ready") {
      const fresh = createGame(g.mode, Number(seed()));
      setSeed(String(fresh.seed));
      recorded = false;
      listen(start(fresh));
    }
    else if (g.phase === "input" || g.phase === "retry") listen(repeat(g));
    else if (g.phase === "between") listen(advance(g));
    else if (g.phase === "won" || g.phase === "lost") reset();
  };
  const pauseSession = (manual = false) => {
    if (
      game().phase === "paused" ||
      (!manual && !["listening", "input"].includes(game().phase))
    )
      return;
    setGame(pause(game()));
    stop();
    setHelp(false);
    dialog.showModal();
  };
  const closeDialog = () => {
    if (dialog.open) dialog.close();
    const g = game();
    if (g.phase === "paused") {
      const next = resume(g);
      if (next.phase === "listening") listen(next);
      else {
        setGame(next);
        setAnnouncement("Sua vez. Continue de onde parou.");
      }
    }
    field.focus({ preventScroll: true });
  };
  const showHelp = () => {
    setGame(pause(game()));
    stop();
    setHelp(true);
    dialog.showModal();
  };
  const keys = (e: KeyboardEvent) => {
    if (dialog.open) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDialog();
      }
      return;
    }
    if (!field.contains(e.target as Node)) return;
    if (/^[1-5]$/.test(e.key)) {
      e.preventDefault();
      if (!e.repeat) press(Number(e.key) - 1);
    }
    if (e.key.toLowerCase() === "p") {
      e.preventDefault();
      pauseSession(true);
    }
  };
  onMount(() => {
    waves = new Waves(canvas, motion);
    const blur = () => pauseSession(),
      visibility = () => {
        if (document.hidden) blur();
      };
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", visibility);
    onCleanup(() => {
      stop();
      waves?.destroy();
      audio.destroy();
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", visibility);
    });
  });
  const title = () =>
    ({
      ready: "Sua memória tem ritmo.",
      listening: "Deixe a frase entrar.",
      input: "Agora, devolva.",
      between: "Isso ficou na memória.",
      retry: "O silêncio também ensina.",
      won: "Você encontrou o ritmo.",
      lost: "Uma pausa. Outro começo.",
      paused: "O tempo é seu.",
    })[game().phase];
  const category = () =>
    `${game().mode}-${game().assisted ? "guided" : "solo"}`;
  const primaryLabel = () =>
    ({
      ready: "Começar sessão",
      listening: "Escute a frase…",
      input: "Reouvir · sessão guiada",
      between: "Ouvir próxima frase",
      retry: "Ouvir a mesma frase",
      won: "Preparar nova sessão",
      lost: "Tentar outra vez",
      paused: "Sessão pausada",
    })[game().phase];
  return (
    <div classList={{ app: true, reduced: save().reduced }} onKeyDown={keys}>
      <header>
        <a class="wordmark" href="./" aria-label="Síncope início">
          síncope<span>●</span>
        </a>
        <p>
          UM PEQUENO EXERCÍCIO
          <br />
          DE ESCUTA E MEMÓRIA.
        </p>
        <nav aria-label="Preferências">
          <button onClick={showHelp}>
            Como jogar <span>?</span>
          </button>
          <button
            aria-pressed={save().sound}
            onClick={() => {
              const next = { ...save(), sound: !save().sound };
              persist(next);
              if (!next.sound) audio.stop();
              else audio.note(0);
            }}
          >
            Som {save().sound ? "ligado" : "desligado"}
          </button>
          <button
            aria-pressed={save().reduced}
            onClick={() => {
              persist({ ...save(), reduced: !save().reduced });
              waves?.stop();
            }}
          >
            Menos movimento
          </button>
        </nav>
      </header>
      <main>
        <div class="opening">
          <p class="edition">ESTUDO Nº 06 / JOGO DE MEMÓRIA AUDIOVISUAL</p>
          <h1>
            Ouça.<em>Lembre.</em>Devolva.
          </h1>
          <p class="intro">
            Cinco timbres, um pequeno desafio.
            <br />
            Nem tudo volta na mesma ordem.
          </p>
        </div>
        <section class="instrument" aria-label="Instrumento de memória">
          <div class="session-line">
            <span class="mode-name">
              {MODES[game().mode].name} <i>↗</i>
            </span>
            <div
              class="rounds"
              aria-label={`Frase ${game().round + 1} de ${MODES[game().mode].rounds}`}
            >
              <For
                each={Array.from(
                  { length: MODES[game().mode].rounds },
                  (_, i) => i,
                )}
              >
                {(i) => (
                  <span
                    classList={{
                      done: i < game().round || game().phase === "won",
                      current: i === game().round,
                    }}
                  >
                    {i + 1}
                  </span>
                )}
              </For>
            </div>
            <span
              class="lives"
              aria-label={`${3 - game().errors} tentativas restantes`}
            >
              TENTATIVAS{" "}
              <b>
                {"●".repeat(3 - game().errors)}
                {"○".repeat(game().errors)}
              </b>
            </span>
          </div>
          <div class="stage">
            <canvas ref={canvas} aria-hidden="true" />
            <div class="direction">
              <span>
                {reversed(game())
                  ? "↶ DO FIM PARA O INÍCIO"
                  : "→ NA MESMA ORDEM"}
              </span>
              <strong>{title()}</strong>
              <small id="announcement" role="status" aria-live="polite">
                {announcement()}
              </small>
            </div>
            <div
              ref={field}
              class="keyboard"
              tabindex="0"
              role="group"
              aria-label="Instrumento. Use números de 1 a 5 para tocar e P para pausar."
            >
              <For each={PADS}>
                {(pad, i) => (
                  <button
                    class={`pad pad-${i()}`}
                    classList={{ active: active() === i() }}
                    aria-label={`${i() + 1} ${pad.name}`}
                    aria-pressed={active() === i()}
                    disabled={!["ready", "input"].includes(game().phase)}
                    onClick={() => press(i())}
                  >
                    <span class="pad-number">0{i() + 1}</span>
                    <span class="pad-symbol" aria-hidden="true">
                      {pad.symbol}
                    </span>
                    <span class="pad-name">{pad.name}</span>
                    <span class="pad-note">
                      {["DÓ", "RÉ", "MI", "SOL", "LÁ"][i()]}
                    </span>
                    <span class="pad-dot" />
                  </button>
                )}
              </For>
            </div>
          </div>
          <div class="response-line">
            <span>
              FRASE <b>{String(game().round + 1).padStart(2, "0")}</b> /{" "}
              {String(MODES[game().mode].rounds).padStart(2, "0")}
            </span>
            <div
              class="response-dots"
              aria-label={`${game().progress} de ${phrase(game()).length} notas respondidas`}
            >
              <For each={phrase(game())}>
                {(_, i) => <i classList={{ filled: game().progress > i() }} />}
              </For>
            </div>
            <span>
              <b>{game().score.toLocaleString("pt-BR")}</b> PONTOS
            </span>
          </div>
        </section>
        <section class="transport" aria-label="Controles da sessão">
          <div class="configuration">
            <label>
              SESSÃO
              <select
                aria-label="Modo da sessão"
                value={game().mode}
                disabled={playing()}
                onChange={(e) => reset(e.currentTarget.value as Mode)}
              >
                <option value="sereno">Sereno · 6 frases</option>
                <option value="contratempo">Contratempo · 7 frases</option>
              </select>
            </label>
            <label>
              CÓDIGO
              <input
                aria-label="Código da sequência"
                type="number"
                min="1"
                max="999999"
                value={seed()}
                disabled={playing()}
                onInput={(e) => setSeed(e.currentTarget.value)}
                onBlur={(e) => {
                  const next = normalizeSeed(Number(e.currentTarget.value));
                  setSeed(String(next));
                  e.currentTarget.value = String(next);
                  reset();
                }}
              />
            </label>
          </div>
          <button
            class="primary"
            disabled={game().phase === "listening" || game().phase === "paused"}
            onClick={primary}
          >
            {primaryLabel()} <span>↗</span>
          </button>
          <div class="secondary">
            <button
              disabled={!["listening", "input"].includes(game().phase)}
              onClick={() => pauseSession(true)}
            >
              Pausar <kbd>P</kbd>
            </button>
            <button onClick={() => reset()}>Reiniciar ↺</button>
          </div>
        </section>
        <section class="notes">
          <p>
            <b>01 — OBSERVE</b> As teclas mostram a frase. O som é opcional.
          </p>
          <p>
            <b>02 — DEVOLVA</b> Toque ou use 1–5 no instrumento. Sem pressa.
          </p>
          <p>
            <b>03 — INVERTA</b> Nas frases marcadas com ↶, comece pela última
            nota.
          </p>
        </section>
        <div class="local-record">
          <span>
            RECORDE LOCAL · {game().assisted ? "GUIADO" : "SOLO"} ·{" "}
            {MODES[game().mode].name.toUpperCase()}
          </span>
          <strong>
            {save().best[category()]?.toLocaleString("pt-BR") ?? "—"}
          </strong>
          <span>{save().wins[game().mode]} sessões concluídas neste modo</span>
          <Show when={game().assisted}>
            <em>Reouvir voluntariamente separa este recorde dos solos.</em>
          </Show>
        </div>
      </main>
      <footer>
        <span>FEITO DE PAUSAS, PADRÕES E PEQUENAS DESCOBERTAS.</span>
        <span>Seu progresso fica só neste dispositivo.</span>
      </footer>
      <dialog
        ref={dialog}
        aria-labelledby="dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          closeDialog();
        }}
      >
        <p class="edition">{help() ? "PARTITURA DE BOLSO" : "INTERLÚDIO"}</p>
        <h2 id="dialog-title">
          {help() ? "Escutar também é jogar." : "Respire. Nada se perdeu."}
        </h2>
        <Show
          when={help()}
          fallback={
            <p>
              Na demonstração, retomar recomeça a frase inteira. Na resposta,
              suas notas já acertadas continuam. Nenhuma tentativa é gasta.
            </p>
          }
        >
          <ol>
            <li>
              Observe a frase e repita as teclas por clique/toque ou números 1–5
              no instrumento focado.
            </li>
            <li>
              Frases com ↶ são respondidas do fim para o início. No Sereno:
              frases 3 e 6. No Contratempo: frases pares.
            </li>
            <li>
              Você pode responder sem limite de tempo. Um erro gasta uma
              tentativa e reinicia a resposta da mesma frase; três erros
              encerram a sessão.
            </li>
            <li>
              Uma frase completa vale 100 por nota e mais 100 se não houve erro
              nela. Reouvir voluntariamente marca a sessão como guiada, com
              recorde separado. Pausar não marca assistência.
            </li>
            <li>
              P pausa; Escape retoma. Perder foco pausa automaticamente. Som é
              opcional. O código reproduz a sequência. A tentativa atual não é
              salva ao recarregar.
            </li>
          </ol>
        </Show>
        <button class="primary" onClick={closeDialog}>
          {help() ? "Entendi, voltar" : "Retomar sessão"} <span>↗</span>
        </button>
      </dialog>
    </div>
  );
}
render(() => <App />, document.getElementById("root")!);
