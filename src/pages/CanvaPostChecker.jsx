import { useEffect, useRef, useState } from "react";
import styled, { css } from "styled-components";
import {
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineFolderOpen,
  HiOutlinePhoto,
} from "react-icons/hi2";

import Logo from "@/ui/Logo";
import Heading from "@/ui/Heading";
import Button from "@/ui/Button";
import Admonition from "@/ui/Admonition";
import { analyzeFile, isSupportedFile } from "@/utils/aiMarkers";

const IMAGE_PREVIEW = /\.(png|jpe?g|webp|gif)$/i;

const Page = styled.main`
  min-height: 100vh;
  background-color: var(--color-grey-50);
  padding: 4.8rem 1.6rem;
`;

const Container = styled.div`
  max-width: 80rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2.4rem;

  & img[alt="Logo"] {
    height: 6.4rem;
  }
`;

const Intro = styled.p`
  color: var(--color-grey-500);
  font-size: 1.5rem;
  text-align: center;
`;

const DropZone = styled.div`
  border: 2px dashed var(--color-grey-300);
  border-radius: var(--border-radius-lg);
  background-color: var(--color-grey-0);
  padding: 4rem 2.4rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.6rem;
  text-align: center;

  & > svg {
    width: 4.8rem;
    height: 4.8rem;
    color: var(--color-brand-600);
  }

  ${(props) =>
    props.$active &&
    css`
      border-color: var(--color-brand-600);
      background-color: var(--color-brand-10);
    `}
`;

const Buttons = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.2rem;

  & button {
    display: inline-flex;
    align-items: center;
    gap: 0.8rem;
    border: none;
    border-radius: var(--border-radius-sm);
  }
`;

const Hint = styled.p`
  font-size: 1.3rem;
  color: var(--color-grey-500);
`;

const Summary = styled.div`
  border-radius: var(--border-radius-md);
  padding: 1.6rem 2rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 1.2rem;

  & svg {
    flex-shrink: 0;
    width: 2.8rem;
    height: 2.8rem;
  }

  ${(props) =>
    props.$flagged
      ? css`
          background-color: var(--color-red-100);
          color: var(--color-red-800);
        `
      : css`
          background-color: var(--color-green-100);
          color: var(--color-green-800);
        `}
`;

const Folder = styled.section`
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
  overflow: hidden;

  & h3 {
    font-size: 1.5rem;
    font-weight: 600;
    padding: 1.2rem 1.6rem;
    border-bottom: 1px solid var(--color-grey-100);
    display: flex;
    align-items: center;
    gap: 0.8rem;
  }
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 2.4rem 1fr;
  gap: 1.2rem;
  padding: 1rem 1.6rem;
  font-size: 1.4rem;
  align-items: start;

  & + & {
    border-top: 1px solid var(--color-grey-100);
  }

  & > svg {
    width: 2.2rem;
    height: 2.2rem;
    color: ${(props) =>
      props.$flagged ? "var(--color-red-700)" : "var(--color-green-700)"};
  }

  ${(props) =>
    props.$flagged &&
    css`
      background-color: color-mix(in srgb, var(--color-red-100) 35%, transparent);
    `}
`;

const FileName = styled.div`
  font-weight: 500;
  overflow-wrap: anywhere;
`;

const Flagged = styled.div`
  display: flex;
  gap: 1.6rem;
  margin-top: 0.8rem;
  align-items: flex-start;

  & img {
    width: 9.6rem;
    border-radius: var(--border-radius-sm);
    border: 1px solid var(--color-grey-200);
    flex-shrink: 0;
  }

  & ul {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  & small {
    display: block;
    color: var(--color-grey-500);
    font-size: 1.3rem;
  }

  @media (max-width: 500px) {
    flex-direction: column;
  }
`;

const Help = styled.div`
  font-size: 1.4rem;
  color: var(--color-grey-600);
  display: flex;
  flex-direction: column;
  gap: 0.8rem;

  & h2 {
    font-size: 1.6rem;
    font-weight: 600;
    color: var(--color-grey-700);
  }

  & ul {
    padding-left: 2rem;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
`;

// Parcourt récursivement un dossier déposé par glisser-déposer.
async function filesFromEntry(entry, path = "") {
  if (entry.isFile) {
    const file = await new Promise((res, rej) => entry.file(res, rej));
    return [{ file, folder: path || "Fichiers" }];
  }
  if (!entry.isDirectory) return [];
  const reader = entry.createReader();
  const children = [];
  let batch;
  do {
    batch = await new Promise((res, rej) => reader.readEntries(res, rej));
    children.push(...batch);
  } while (batch.length);
  const folder = path ? `${path}/${entry.name}` : entry.name;
  const nested = await Promise.all(children.map((c) => filesFromEntry(c, folder)));
  return nested.flat();
}

function folderOf(file) {
  const parts = (file.webkitRelativePath || "").split("/");
  return parts.length > 1 ? parts.slice(0, -1).join("/") : "Fichiers";
}

function sortKey(name) {
  const stem = name.replace(/\.[^.]+$/, "");
  return /^\d+$/.test(stem) ? Number(stem) : Infinity;
}

function CanvaPostChecker() {
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInput = useRef(null);
  const folderInput = useRef(null);
  const previews = useRef([]);

  useEffect(() => () => previews.current.forEach(URL.revokeObjectURL), []);

  async function analyze(items) {
    const supported = items.filter(({ file }) => isSupportedFile(file.name));
    previews.current.forEach(URL.revokeObjectURL);
    previews.current = [];
    setIsLoading(true);
    try {
      const analyzed = await Promise.all(
        supported.map(async ({ file, folder }) => {
          const reasons = await analyzeFile(file);
          let preview = null;
          if (reasons.length && IMAGE_PREVIEW.test(file.name)) {
            preview = URL.createObjectURL(file);
            previews.current.push(preview);
          }
          return { name: file.name, folder, reasons, preview };
        }),
      );
      analyzed.sort(
        (a, b) =>
          a.folder.localeCompare(b.folder) ||
          sortKey(a.name) - sortKey(b.name) ||
          a.name.localeCompare(b.name),
      );
      setResults(analyzed);
    } finally {
      setIsLoading(false);
    }
  }

  function handleInput(e) {
    const files = [...e.target.files].map((file) => ({
      file,
      folder: folderOf(file),
    }));
    e.target.value = "";
    analyze(files);
  }

  async function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const entries = [...e.dataTransfer.items]
      .map((item) => item.webkitGetAsEntry?.())
      .filter(Boolean);
    const files = entries.length
      ? (await Promise.all(entries.map((entry) => filesFromEntry(entry)))).flat()
      : [...e.dataTransfer.files].map((file) => ({ file, folder: "Fichiers" }));
    analyze(files);
  }

  const flaggedCount = results?.filter((r) => r.reasons.length).length ?? 0;
  const folders = results
    ? [...new Set(results.map((r) => r.folder))].map((folder) => ({
        folder,
        files: results.filter((r) => r.folder === folder),
      }))
    : [];

  return (
    <Page>
      <title>Vérificateur mention IA – 321Vegan Tool</title>
      <meta name="robots" content="noindex, nofollow" />

      <Container>
        <Logo />
        <Heading as="h4">Vérificateur de mention « Infos IA »</Heading>
        <Intro>
          Dépose les images d&apos;un post (exportées de Canva ou d&apos;ailleurs)
          pour savoir lesquelles déclencheront la mention IA sur Instagram. Les
          fichiers sont analysés dans ton navigateur et ne sont envoyés nulle
          part.
        </Intro>

        <DropZone
          $active={isDragging}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <HiOutlinePhoto />
          <div>Glisse ici un dossier ou des images</div>
          <Buttons>
            <Button
              $variation="primary"
              $size="medium"
              onClick={() => folderInput.current?.click()}
              disabled={isLoading}
            >
              <HiOutlineFolderOpen /> Choisir un dossier
            </Button>
            <Button
              $variation="secondary"
              $size="medium"
              onClick={() => fileInput.current?.click()}
              disabled={isLoading}
            >
              <HiOutlinePhoto /> Choisir des images
            </Button>
          </Buttons>
          <Hint>PNG, JPG, WebP, HEIC, GIF, MP4, MOV</Hint>
          <input
            ref={folderInput}
            type="file"
            webkitdirectory=""
            directory=""
            multiple
            hidden
            onChange={handleInput}
          />
          <input
            ref={fileInput}
            type="file"
            accept="image/*,video/*"
            multiple
            hidden
            onChange={handleInput}
          />
        </DropZone>

        {isLoading && <Intro>Analyse en cours…</Intro>}

        {results && !isLoading && results.length === 0 && (
          <Admonition variation="warning">
            Aucune image ou vidéo prise en charge dans ce que tu as déposé.
          </Admonition>
        )}

        {results && !isLoading && results.length > 0 && (
          <>
            <Summary $flagged={flaggedCount > 0}>
              {flaggedCount > 0 ? (
                <>
                  <HiOutlineExclamationTriangle />
                  <span>
                    {flaggedCount} fichier{flaggedCount > 1 ? "s" : ""} sur{" "}
                    {results.length} déclencher
                    {flaggedCount > 1 ? "ont" : "a"} la mention « Infos IA ».
                    Dans un carrousel, une seule slide marquée suffit pour que
                    tout le post l&apos;ait.
                  </span>
                </>
              ) : (
                <>
                  <HiOutlineCheckCircle />
                  <span>
                    Aucun marqueur IA dans les {results.length} fichier
                    {results.length > 1 ? "s" : ""}.
                  </span>
                </>
              )}
            </Summary>

            {folders.map(({ folder, files }) => (
              <Folder key={folder}>
                <h3>
                  <HiOutlineFolderOpen /> {folder}
                </h3>
                {files.map((r) => (
                  <Row key={r.name} $flagged={r.reasons.length > 0}>
                    {r.reasons.length ? (
                      <HiOutlineExclamationTriangle />
                    ) : (
                      <HiOutlineCheckCircle />
                    )}
                    <div>
                      <FileName>{r.name}</FileName>
                      {r.reasons.length > 0 && (
                        <Flagged>
                          {r.preview && <img src={r.preview} alt={r.name} />}
                          <ul>
                            {r.reasons.map((reason) => (
                              <li key={reason.label}>
                                {reason.label}
                                {reason.detail && <small>{reason.detail}</small>}
                              </li>
                            ))}
                          </ul>
                        </Flagged>
                      )}
                    </div>
                  </Row>
                ))}
              </Folder>
            ))}

            {flaggedCount === 0 && (
              <Admonition variation="info" icon="hint">
                Si la mention apparaît quand même, elle vient d&apos;ailleurs :
                un filigrane invisible dans les pixels (certaines images
                générées par IA en ont), ou une retouche IA faite directement
                dans l&apos;appli Instagram.
              </Admonition>
            )}
          </>
        )}

        <Help>
          <h2>Comment corriger une slide marquée ?</h2>
          <ul>
            <li>
              Dans Canva, cherche sur cette slide l&apos;élément en cause : une
              photo ou illustration de la bibliothèque générée par IA, ou un
              outil « Magic » (Magic Expand, Magic Edit, détourage…).
            </li>
            <li>Remplace-le, réexporte, puis revérifie ici.</li>
            <li>
              Un post déjà publié garde généralement la mention : il faut le
              supprimer et le republier.
            </li>
          </ul>
        </Help>
      </Container>
    </Page>
  );
}

export default CanvaPostChecker;
