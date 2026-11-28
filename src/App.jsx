import { useEffect, useRef, useState } from "react";
import {
  ArrowUpFromLine,
  Camera,
  Check,
  ChevronDown,
  ImagePlus,
  Leaf,
  LockKeyhole,
  RotateCcw,
  X,
} from "lucide-react";

const COVER = "/feuilles.jpg";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024;

function PhotoGuide() {
  return (
    <details className="group mt-6 border-t border-line pt-5">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <Camera size={18} aria-hidden="true" />
        Comment prendre une bonne photo ?
        <ChevronDown
          size={17}
          aria-hidden="true"
          className="ml-auto transition-transform group-open:rotate-180"
        />
      </summary>

      <ul className="mt-4 list-disc space-y-2 pl-8 text-sm leading-6 text-moss">
        <li>Cadre une seule feuille et garde ses bords visibles.</li>
        <li>Privilégie la lumière du jour et évite le flash.</li>
        <li>Fais la mise au point sur la zone qui présente des taches.</li>
      </ul>
    </details>
  );
}

export default function App() {
  const inputRef = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  // Libère la mémoire quand l’image est remplacée ou retirée.
  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  function selectPhoto(files) {
    if (!files?.length) return;

    if (files.length > 1) {
      setError("Choisis une seule photo à la fois.");
      return;
    }

    const file = files[0];

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Format non pris en charge. Choisis un fichier JPG, PNG ou WebP.");
      return;
    }

    if (file.size > MAX_SIZE) {
      setError("Cette image dépasse 10 Mo. Choisis une photo plus légère.");
      return;
    }

    setError("");
    setPhoto({ file, url: URL.createObjectURL(file) });
  }

  function removePhoto() {
    setPhoto(null);
    setError("");
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    selectPhoto(event.dataTransfer.files);
  }

  return (
    <div className="min-h-screen px-4 sm:px-8">
      <header className="mx-auto flex max-w-6xl items-center justify-between border-b border-line py-5">
        <div className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-full bg-forest text-lime">
            <Leaf size={22} aria-hidden="true" />
          </span>
          <span className="font-display text-4xl leading-none">Folia</span>
        </div>

        <span className="text-sm font-medium text-moss">Espace d’observation</span>
      </header>

      <main className="mx-auto my-6 grid max-w-6xl overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_18px_60px_-35px_#193c3155] sm:my-10 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Panneau botanique */}
        <section className="relative isolate flex min-h-64 items-end overflow-hidden bg-forest p-7 text-white sm:p-10 lg:min-h-[600px]">
          <img
            src={COVER}
            alt=""
            className="absolute inset-0 -z-20 size-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#10291f] via-[#10291f]/45 to-transparent" />

          <div>
            <p className="mb-4 text-xs font-semibold tracking-[0.19em] text-lime uppercase">
              Observation botanique
            </p>
            <h1 className="font-display text-6xl leading-[0.96] sm:text-7xl">
              Une feuille,
              <br />
              <em className="text-lime">à la loupe.</em>
            </h1>
            <p className="mt-5 max-w-xs text-sm leading-6 text-white/90">
              Nervures, taches, changements de couleur… tout commence
              par une photo nette.
            </p>
          </div>
        </section>

        {/* Panneau d’importation */}
        <section
          aria-labelledby="upload-title"
          className="flex min-w-0 flex-col justify-center p-6 sm:p-10 lg:p-12"
        >
          <h2 id="upload-title" className="font-display text-4xl sm:text-5xl">
            Importer une feuille
          </h2>
          <p className="mt-2 text-sm leading-6 text-moss">
            Choisis une photo de ta plante pour examiner la feuille en détail.
          </p>

          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={ACCEPTED_TYPES.join(",")}
            onChange={(event) => {
              selectPhoto(event.target.files);
              event.target.value = "";
            }}
          />

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setDragging(false);
              }
            }}
            onDrop={handleDrop}
            className={`mt-7 rounded-2xl border-2 border-dashed p-4 transition-colors ${
              dragging
                ? "border-forest bg-lime/50"
                : "border-[#b7c6ac] bg-[#f7f9f3]"
            }`}
          >
            {photo ? (
              <figure>
                <img
                  key={photo.url}
                  src={photo.url}
                  alt="Aperçu de la feuille sélectionnée"
                  onError={() => {
                    setPhoto(null);
                    setError("Cette image est illisible. Essaie une autre photo.");
                  }}
                  className="h-52 w-full rounded-xl bg-white object-contain"
                />
                <figcaption className="mt-3 flex min-w-0 items-center gap-2 text-sm">
                  <Check size={17} className="shrink-0 text-moss" aria-hidden="true" />
                  <span className="truncate font-semibold" title={photo.file.name}>
                    {photo.file.name}
                  </span>
                  <span className="ml-auto shrink-0 text-xs text-moss">
                    {Math.max(1, Math.round(photo.file.size / 1024))} Ko
                  </span>
                </figcaption>
              </figure>
            ) : (
              <div className="flex min-h-48 flex-col items-center justify-center text-center">
                <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-[#e6eddc] text-forest">
                  <ImagePlus size={26} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <p className="font-semibold">
                  {dragging ? "Relâche la photo ici" : "Glisse ta photo ici"}
                </p>
                <p className="mt-1 text-xs text-moss">
                  JPG, PNG ou WebP · 10 Mo maximum
                </p>
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-[#285642]"
            >
              {photo ? <RotateCcw size={17} /> : <ArrowUpFromLine size={18} />}
              {photo ? "Remplacer la photo" : "Choisir une photo"}
            </button>

            {photo && (
              <button
                type="button"
                onClick={removePhoto}
                className="flex min-h-12 items-center justify-center gap-1 rounded-xl border border-line px-4 text-sm font-medium hover:bg-paper"
              >
                <X size={16} />
                Retirer
              </button>
            )}
          </div>

          <p className="mt-3 flex items-center justify-center gap-2 text-xs text-moss">
            <LockKeyhole size={13} aria-hidden="true" />
            Ta photo reste sur ton appareil.
          </p>

          <PhotoGuide />
        </section>
      </main>
    </div>
  );
}