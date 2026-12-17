import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  REPO_COMMITS,
  REPO_FILES_BY_EDITION,
  type EditionKey,
} from '../data/siteData';
import { PixelSeam } from './PixelSeam';
import { SplitLine } from './SplitLine';

interface RepoIdeSectionProps {
  onGetAccess: () => void;
}

function highlightLine(line: string): ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('//') || trimmed.startsWith('#')) {
    return <span style={{ color: '#9e9b93' }}>{line}</span>;
  }

  const tokens = line.split(
    /(\b(?:import|from|export|async|function|const|return|if|await|interface|type)\b|'[^']*'|`[^`]*`)/g
  );

  return tokens.map((tok, i) => {
    if (!tok) return null;
    if (
      /^(import|from|export|async|function|const|return|if|await|interface|type)$/.test(
        tok
      )
    ) {
      return (
        <span key={i} style={{ color: '#ff9100' }}>
          {tok}
        </span>
      );
    }
    if (tok.startsWith("'") || tok.startsWith('`')) {
      return (
        <span key={i} style={{ color: '#dfd1b0' }}>
          {tok}
        </span>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

export function RepoIdeSection({ onGetAccess }: RepoIdeSectionProps) {
  const [edition, setEdition] = useState<EditionKey>('nextjs');
  const files = REPO_FILES_BY_EDITION[edition];
  const [activePath, setActivePath] = useState<string>(files[0].path);
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});
  const [terminalOpen, setTerminalOpen] = useState<boolean>(true);
  const [quickOpen, setQuickOpen] = useState<boolean>(false);
  const [quickQuery, setQuickQuery] = useState<string>('');
  const [commitsOpen, setCommitsOpen] = useState<boolean>(false);
  const [terminalInput, setTerminalInput] = useState<string>('');
  const [terminalHistory, setTerminalHistory] = useState<string[]>([
    'Content Architecture Shell — type `help` for commands.',
  ]);

  const codeScrollRef = useRef<HTMLDivElement>(null);
  const ideRef = useRef<HTMLDivElement>(null);
  const quickInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setActivePath(REPO_FILES_BY_EDITION[edition][0].path);
  }, [edition]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === 'k') {
        e.preventDefault();
        setQuickOpen((prev) => !prev);
      } else if (key === 'j') {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (quickOpen) {
      setTimeout(() => quickInputRef.current?.focus(), 20);
    }
  }, [quickOpen]);

  const activeFile = useMemo(
    () => files.find((f) => f.path === activePath) ?? files[0],
    [files, activePath]
  );

  const lines = useMemo(() => activeFile.content.split('\n'), [activeFile]);

  const groupedFolders = useMemo(() => {
    const rootFiles = files.filter((f) => !f.folder);
    const folderMap = new Map<string, typeof files>();
    for (const f of files) {
      if (!f.folder) continue;
      const arr = folderMap.get(f.folder) ?? [];
      arr.push(f);
      folderMap.set(f.folder, arr);
    }
    return { rootFiles, folders: Array.from(folderMap.entries()) };
  }, [files]);

  const filteredQuickFiles = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return files;
    return files.filter((f) => f.path.toLowerCase().includes(q));
  }, [files, quickQuery]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;

    const append = (output: string) =>
      setTerminalHistory((prev) => [...prev, `$ ${cmd}`, output]);

    if (cmd === 'clear') {
      setTerminalHistory([]);
      return;
    }

    if (cmd === 'help') {
      append(
        'Commands: help, ls, tree, cat README.md, cat AGENTS.md, git log, plop, get-access, clear'
      );
      return;
    }

    if (cmd === 'ls') {
      append(files.map((f) => f.path).join('   '));
      return;
    }

    if (cmd === 'tree') {
      append(files.map((f) => `├── ${f.path}`).join('\n'));
      return;
    }

    if (cmd === 'cat README.md' || cmd === 'cat AGENTS.md') {
      const targetName = cmd.replace('cat ', '').trim();
      const target = files.find((f) => f.path === targetName);
      if (target) {
        setActivePath(target.path);
        append(target.content);
      } else {
        append(`cat: ${targetName}: No such file`);
      }
      return;
    }

    if (cmd === 'git log') {
      setCommitsOpen(true);
      append(
        REPO_COMMITS.map((c) => `${c.hash} (${c.date}) ${c.message}`).join('\n')
      );
      return;
    }

    if (cmd === 'plop') {
      append(
        '? Block name: heroSplit\n✔ Created sanity/schema/blocks/heroSplit.ts\n✔ Registered block in blockRegistry\n✔ Added GROQ projection & view component\n✔ Executed pnpm typegen (0 drift)'
      );
      return;
    }

    if (cmd === 'get-access') {
      append('Jumping to license checkout...');
      onGetAccess();
      return;
    }

    append(`command not found: ${cmd}. Type \`help\` for available commands.`);
  };

  return (
    <section id="the-repo" className="repo-anchor" data-minimap="light-panel">
      <PixelSeam direction="dark-to-light" darkColor="#191919" lightColor="#f1eee7" />

      <div className="repo-section">
        <div className="container">
          <div className="repo-header">
            <div>
              <div
                className="text-ui"
                style={{ color: 'var(--color-dark-grey)', marginBottom: '12px' }}
                data-minimap="text"
              >
                02 / SOURCE INSPECTION
              </div>
              <h2 className="text-headline-10" data-minimap="heading">
                <SplitLine>Inspect the actual</SplitLine>
                <SplitLine delayMs={80}>repository before you buy.</SplitLine>
              </h2>
            </div>

            <div className="text-caption-10" style={{ color: 'var(--color-dark-grey)' }}>
              THIS IS THE ACTUAL REPO.
            </div>
          </div>

          <div ref={ideRef} className="repo-ide-shell" data-minimap="ide">
            {/* Top Bar */}
            <div className="repo-topbar">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ display: 'flex', gap: '6px' }} aria-hidden="true">
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#3a3a3a' }} />
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#3a3a3a' }} />
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#3a3a3a' }} />
                </div>

                <div className="repo-edition-switch" role="tablist" aria-label="Repository edition">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={edition === 'nextjs'}
                    className={`repo-edition-btn ${edition === 'nextjs' ? 'is-active' : ''}`}
                    onClick={() => setEdition('nextjs')}
                  >
                    NEXT.JS
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={edition === 'astro'}
                    className={`repo-edition-btn ${edition === 'astro' ? 'is-active' : ''}`}
                    onClick={() => setEdition('astro')}
                  >
                    ASTRO
                  </button>
                </div>
              </div>

              <div className="text-ui" style={{ color: 'rgba(241, 238, 231, 0.55)' }}>
                THIS IS THE ACTUAL REPO.
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  className="repo-kbd-btn"
                  onClick={() => setTerminalOpen((prev) => !prev)}
                >
                  <span>TERMINAL</span>
                  <kbd style={{ opacity: 0.6 }}>Ctrl J</kbd>
                </button>
                <button
                  type="button"
                  className="repo-kbd-btn"
                  onClick={() => setQuickOpen(true)}
                >
                  <span>SEARCH</span>
                  <kbd style={{ opacity: 0.6 }}>Ctrl K</kbd>
                </button>
              </div>
            </div>

            {/* Explorer + Code */}
            <div className="repo-workspace">
              <aside className="repo-sidebar" aria-label="Repository explorer">
                <div
                  className="text-ui"
                  style={{
                    color: 'rgba(241, 238, 231, 0.4)',
                    padding: '4px 8px 10px',
                    fontSize: '10px',
                  }}
                >
                  EXPLORER ({edition.toUpperCase()})
                </div>

                {groupedFolders.folders.map(([folder, folderFiles]) => {
                  const isCollapsed = !!collapsedFolders[folder];
                  return (
                    <div key={folder} style={{ marginBottom: '4px' }}>
                      <button
                        type="button"
                        className="repo-tree-item"
                        onClick={() =>
                          setCollapsedFolders((prev) => ({
                            ...prev,
                            [folder]: !prev[folder],
                          }))
                        }
                        style={{ color: 'rgba(241, 238, 231, 0.9)', fontWeight: 500 }}
                      >
                        <span style={{ width: '12px', color: 'var(--color-accent)' }}>
                          {isCollapsed ? '▸' : '▾'}
                        </span>
                        <span>{folder}/</span>
                      </button>

                      {!isCollapsed &&
                        folderFiles.map((file) => (
                          <button
                            key={file.path}
                            type="button"
                            onClick={() => setActivePath(file.path)}
                            className={`repo-tree-item ${
                              activeFile.path === file.path ? 'is-active' : ''
                            }`}
                            style={{ paddingLeft: '24px' }}
                          >
                            <span>{file.name}</span>
                          </button>
                        ))}
                    </div>
                  );
                })}

                {groupedFolders.rootFiles.map((file) => (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setActivePath(file.path)}
                    className={`repo-tree-item ${
                      activeFile.path === file.path ? 'is-active' : ''
                    }`}
                  >
                    <span style={{ width: '12px', opacity: 0.5 }}>•</span>
                    <span>{file.name}</span>
                  </button>
                ))}
              </aside>

              <div className="repo-editor-pane">
                <div className="repo-tab-bar">
                  <span>{activeFile.path}</span>
                  <span style={{ color: 'rgba(241, 238, 231, 0.45)', fontSize: '11px' }}>
                    {lines.length} LINES • UTF-8
                  </span>
                </div>

                <div className="repo-code-wrap">
                  <div ref={codeScrollRef} className="repo-code-scroll">
                    {lines.map((line, i) => (
                      <div key={i} className="repo-code-line">
                        <span className="repo-line-num">{i + 1}</span>
                        <span style={{ whiteSpace: 'pre' }}>{highlightLine(line)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Clickable Code Minimap */}
                  <div
                    className="repo-minimap"
                    title="Click to jump in file"
                    onClick={(e) => {
                      const scroller = codeScrollRef.current;
                      if (!scroller) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const ratio = Math.max(
                        0,
                        Math.min(1, (e.clientY - rect.top) / rect.height)
                      );
                      scroller.scrollTop =
                        ratio * (scroller.scrollHeight - scroller.clientHeight);
                    }}
                  >
                    {lines.map((line, i) => {
                      const widthPct = Math.min(100, Math.max(12, line.length * 1.4));
                      return (
                        <div
                          key={i}
                          style={{
                            height: '3px',
                            width: `${widthPct}%`,
                            backgroundColor: line.includes('export') || line.startsWith('#')
                              ? 'rgba(255, 145, 0, 0.55)'
                              : 'rgba(241, 238, 231, 0.22)',
                            borderRadius: '1px',
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {terminalOpen && (
                  <div className="repo-terminal">
                    <div className="repo-terminal-log">
                      {terminalHistory.map((entry, idx) => (
                        <div key={idx} style={{ marginBottom: '4px' }}>
                          {entry}
                        </div>
                      ))}
                    </div>

                    <form
                      className="repo-terminal-input-row"
                      onSubmit={(e) => {
                        e.preventDefault();
                        runCommand(terminalInput);
                        setTerminalInput('');
                      }}
                    >
                      <span style={{ color: 'var(--color-accent)' }}>$</span>
                      <input
                        type="text"
                        className="repo-terminal-input"
                        value={terminalInput}
                        onChange={(e) => setTerminalInput(e.target.value)}
                        placeholder="Type `help`, `plop`, `git log`, `cat AGENTS.md`..."
                        aria-label="Interactive repository terminal"
                      />
                    </form>
                  </div>
                )}
              </div>
            </div>

            {/* Commit History Drawer inside IDE */}
            {commitsOpen && (
              <div
                style={{
                  borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                  backgroundColor: '#131313',
                  padding: '12px 16px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    color: 'var(--color-accent)',
                  }}
                >
                  <span>RECENT COMMIT HISTORY (256 TOTAL)</span>
                  <button
                    type="button"
                    onClick={() => setCommitsOpen(false)}
                    style={{ color: 'var(--color-off-white)' }}
                  >
                    CLOSE ×
                  </button>
                </div>
                {REPO_COMMITS.map((c) => (
                  <div
                    key={c.hash}
                    style={{
                      display: 'flex',
                      gap: '14px',
                      paddingBlock: '4px',
                      color: 'rgba(241, 238, 231, 0.8)',
                    }}
                  >
                    <span style={{ color: 'var(--color-accent)' }}>{c.hash}</span>
                    <span style={{ color: 'rgba(241, 238, 231, 0.45)', minWidth: '64px' }}>
                      {c.date}
                    </span>
                    <span>{c.message}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Status Bar */}
            <div className="repo-statusbar">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="status-dot-wrap" aria-hidden="true">
                  <span className="status-dot-ping" />
                  <span className="status-dot-core" />
                </span>
                <span>MAIN • UPDATED TODAY</span>
              </div>

              <button
                type="button"
                onClick={() => setCommitsOpen((prev) => !prev)}
                style={{
                  color: 'var(--color-off-white)',
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px',
                }}
              >
                256 COMMITS
              </button>
            </div>

            {/* Quick File Search Modal (Ctrl K) */}
            {quickOpen && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(0, 0, 0, 0.65)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  paddingTop: '56px',
                  zIndex: 20,
                }}
                onClick={() => setQuickOpen(false)}
              >
                <div
                  style={{
                    width: 'min(480px, 92%)',
                    backgroundColor: '#1f1f1f',
                    border: '1px solid rgba(255, 255, 255, 0.16)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    boxShadow: '0 24px 48px rgba(0, 0, 0, 0.5)',
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    ref={quickInputRef}
                    type="text"
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setQuickOpen(false);
                      if (e.key === 'Enter' && filteredQuickFiles[0]) {
                        setActivePath(filteredQuickFiles[0].path);
                        setQuickOpen(false);
                        setQuickQuery('');
                      }
                    }}
                    placeholder="Jump to file in repo..."
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                  <div style={{ maxHeight: '220px', overflowY: 'auto', padding: '6px' }}>
                    {filteredQuickFiles.map((f) => (
                      <button
                        key={f.path}
                        type="button"
                        className={`repo-tree-item ${
                          activeFile.path === f.path ? 'is-active' : ''
                        }`}
                        onClick={() => {
                          setActivePath(f.path);
                          setQuickOpen(false);
                          setQuickQuery('');
                        }}
                      >
                        {f.path}
                      </button>
                    ))}
                    {filteredQuickFiles.length === 0 && (
                      <div
                        style={{
                          padding: '10px',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '12px',
                          color: 'rgba(241, 238, 231, 0.5)',
                        }}
                      >
                        No matching files.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
