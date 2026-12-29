"use client";

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import {
  AddIcon,
  ArrowRightIcon,
  CopyIcon,
  DatabaseGlyph,
  FileCodeGlyph,
  FileGlyph,
  FolderIcon,
  FolderOpenGlyph,
  RemoveIcon,
  TickIcon,
} from "@/components/ui/Icons";
import { MorphNumber } from "@/components/ui/MorphNumber";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export interface FileTreeNode {
  id: string;
  name: string;
  kind: "dir" | "file";
  comment?: string;
  children: FileTreeNode[];
}

export interface FileTreePanelProps {
  title: string;
  rawTree: string;
  copyLabel?: string;
  className?: string;
}

const TREE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function parseFolderTree(raw: string): FileTreeNode {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+$/, ""))
    .filter((l) => l.trim().length > 0);

  if (lines.length === 0) {
    return { id: "root", name: "project-root/", kind: "dir", children: [] };
  }

  const rootLine = lines[0].trim();
  const rootCommentIdx = rootLine.indexOf(" #");
  const rootName =
    rootCommentIdx === -1 ? rootLine : rootLine.slice(0, rootCommentIdx).trim();
  const rootComment =
    rootCommentIdx === -1 ? undefined : rootLine.slice(rootCommentIdx + 2).trim();

  const root: FileTreeNode = {
    id: rootName,
    name: rootName,
    kind: "dir",
    comment: rootComment,
    children: [],
  };

  const stack: { depth: number; node: FileTreeNode }[] = [{ depth: 0, node: root }];

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    const match = line.match(/^([\s│├└─]*)(.*)$/);
    const prefix = match?.[1] ?? "";
    const rest = (match?.[2] ?? line).trim();
    if (!rest) continue;

    const depth = Math.max(1, Math.round(prefix.length / 4));
    const hashIdx = rest.indexOf("#");
    const name = (hashIdx === -1 ? rest : rest.slice(0, hashIdx)).trim();
    const comment = hashIdx === -1 ? undefined : rest.slice(hashIdx + 1).trim();
    const kind: "dir" | "file" = name.endsWith("/") ? "dir" : "file";

    while (stack.length > 1 && stack[stack.length - 1].depth >= depth) {
      stack.pop();
    }

    const parent = stack[stack.length - 1].node;
    const node: FileTreeNode = {
      id: `${parent.id}${name}`,
      name,
      kind,
      comment: comment || undefined,
      children: [],
    };
    parent.children.push(node);

    if (kind === "dir") {
      stack.push({ depth, node });
    }
  }

  return root;
}

function collectExpandableIds(node: FileTreeNode, out: string[] = []): string[] {
  for (const child of node.children) {
    if (child.kind === "dir" && child.children.length > 0) {
      out.push(child.id);
      collectExpandableIds(child, out);
    }
  }
  return out;
}

function collectTopLevelExpandableIds(root: FileTreeNode): string[] {
  return root.children
    .filter((child) => child.kind === "dir" && child.children.length > 0)
    .map((child) => child.id);
}

function getRelativePath(rootName: string, nodeId: string): string {
  return nodeId.startsWith(rootName) ? nodeId.slice(rootName.length) : nodeId;
}

async function copyTextToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch {
      // Ignore clipboard errors
    }
    document.body.removeChild(ta);
  }
}

function renderFileIcon(name: string) {
  if (name === "schema.prisma" || name.endsWith(".prisma")) {
    return <DatabaseGlyph className="hi-sm ft-icon ft-icon-db" />;
  }
  if (
    /\.(ts|tsx|js|jsx|mjs|cjs|css|json|svg|html)$/i.test(name) ||
    name.includes("<resource>")
  ) {
    return <FileCodeGlyph className="hi-sm ft-icon ft-icon-code" />;
  }
  return <FileGlyph className="hi-sm ft-icon ft-icon-file" />;
}

interface TreeBranchProps {
  nodes: FileTreeNode[];
  rootName: string;
  depth: number;
  isBulkTransition: boolean;
  openDirs: Record<string, boolean>;
  copiedPath: string | null;
  onToggleDir: (id: string) => void;
  onCopyFilePath: (path: string) => void;
}

function TreeBranch({
  nodes,
  rootName,
  depth,
  isBulkTransition,
  openDirs,
  copiedPath,
  onToggleDir,
  onCopyFilePath,
}: TreeBranchProps) {
  const cascadeDelay = isBulkTransition ? Math.min(depth - 1, 3) * 0.04 : 0;

  return (
    <div className="ft-children" role="group">
      {nodes.map((node) => {
        if (node.kind === "dir") {
          const hasChildren = node.children.length > 0;
          const isOpen = Boolean(openDirs[node.id]);

          if (!hasChildren) {
            return (
              <div key={node.id} className="ft-node" role="treeitem" aria-selected={false}>
                <div className="ft-row ft-dir-row is-leaf">
                  <span className="ft-main">
                    <span className="ft-chevron-spacer" aria-hidden="true" />
                    <FolderIcon className="hi-sm ft-icon ft-icon-dir" />
                    <span className="ft-name">{node.name}</span>
                  </span>
                  {node.comment && <span className="ft-comment">{node.comment}</span>}
                </div>
              </div>
            );
          }

          return (
            <div
              key={node.id}
              className="ft-node"
              role="treeitem"
              aria-expanded={isOpen}
              aria-selected={false}
            >
              <button
                type="button"
                className={cn("ft-row ft-dir-row", isOpen && "is-open")}
                aria-expanded={isOpen}
                onClick={() => onToggleDir(node.id)}
              >
                <span className="ft-main">
                  <ArrowRightIcon className={cn("hi-xs ft-chevron", isOpen && "is-open")} />
                  <span className={cn("ft-icon-stage", isOpen && "is-open")} aria-hidden="true">
                    <span className="ft-icon-layer ft-icon-closed">
                      <FolderIcon className="hi-sm ft-icon ft-icon-dir" />
                    </span>
                    <span className="ft-icon-layer ft-icon-opened">
                      <FolderOpenGlyph className="hi-sm ft-icon ft-icon-dir is-open" />
                    </span>
                  </span>
                  <span className="ft-name">{node.name}</span>
                  <span
                    className={cn("ft-count tabular-nums", isOpen && "is-hidden")}
                    aria-hidden={isOpen}
                  >
                    {node.children.length}
                  </span>
                </span>
                {node.comment && <span className="ft-comment">{node.comment}</span>}
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <m.div
                    key={`${node.id}-children`}
                    initial={{ height: 0, opacity: 0, y: -4, filter: "blur(4px)" }}
                    animate={{
                      height: "auto",
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      transition: {
                        height: { duration: 0.34, delay: cascadeDelay, ease: TREE_EASE },
                        opacity: { duration: 0.24, delay: cascadeDelay + 0.03, ease: TREE_EASE },
                        y: { duration: 0.28, delay: cascadeDelay, ease: TREE_EASE },
                        filter: { duration: 0.26, delay: cascadeDelay + 0.02, ease: TREE_EASE },
                      },
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                      y: -4,
                      filter: "blur(4px)",
                      transition: {
                        height: { duration: 0.28, ease: TREE_EASE },
                        opacity: { duration: 0.16, ease: TREE_EASE },
                        y: { duration: 0.2, ease: TREE_EASE },
                        filter: { duration: 0.18, ease: TREE_EASE },
                      },
                    }}
                    style={{ overflow: "hidden" }}
                  >
                    <TreeBranch
                      nodes={node.children}
                      rootName={rootName}
                      depth={depth + 1}
                      isBulkTransition={isBulkTransition}
                      openDirs={openDirs}
                      copiedPath={copiedPath}
                      onToggleDir={onToggleDir}
                      onCopyFilePath={onCopyFilePath}
                    />
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          );
        }

        const relPath = getRelativePath(rootName, node.id);
        const isFileCopied = copiedPath === relPath;

        return (
          <div key={node.id} className="ft-node" role="treeitem" aria-selected={false}>
            <button
              type="button"
              className={cn("ft-row ft-file-row", isFileCopied && "is-copied")}
              onClick={() => onCopyFilePath(relPath)}
              title={`Copy path: ${relPath}`}
            >
              <span className="ft-main">
                <span className="ft-chevron-spacer" aria-hidden="true" />
                {renderFileIcon(node.name)}
                <span className="ft-name">{node.name}</span>
                <span
                  className={cn("ft-file-copy-hint", isFileCopied && "is-copied")}
                  aria-hidden="true"
                >
                  <span className="ft-icon-layer ft-icon-closed">
                    <CopyIcon className="hi-xs" />
                  </span>
                  <span className="ft-icon-layer ft-icon-opened">
                    <TickIcon className="hi-xs" />
                  </span>
                </span>
              </span>
              {node.comment && <span className="ft-comment">{node.comment}</span>}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function FileTreePanel({
  title,
  rawTree,
  copyLabel = "Copy Tree",
  className,
}: FileTreePanelProps) {
  const { showToast } = useToast();
  const root = React.useMemo(() => parseFolderTree(rawTree), [rawTree]);
  const expandableIds = React.useMemo(() => collectExpandableIds(root), [root]);

  // Compact initial state: top-level folders open, nested folders collapsed
  const [openDirs, setOpenDirs] = React.useState<Record<string, boolean>>(() => {
    const parsed = parseFolderTree(rawTree);
    const topLevel = new Set(collectTopLevelExpandableIds(parsed));
    const initial: Record<string, boolean> = {};
    for (const id of collectExpandableIds(parsed)) {
      initial[id] = topLevel.has(id);
    }
    return initial;
  });

  const [isBulkTransition, setIsBulkTransition] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [copiedPath, setCopiedPath] = React.useState<string | null>(null);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileCopyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (fileCopyTimerRef.current) clearTimeout(fileCopyTimerRef.current);
    };
  }, []);

  const openCount = React.useMemo(
    () => expandableIds.reduce((count, id) => count + (openDirs[id] ? 1 : 0), 0),
    [expandableIds, openDirs]
  );

  const allExpanded = expandableIds.length > 0 && openCount === expandableIds.length;

  const handleToggleDir = React.useCallback((id: string) => {
    setIsBulkTransition(false);
    setOpenDirs((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleToggleAll = () => {
    const nextState = !allExpanded;
    const next: Record<string, boolean> = {};
    for (const id of expandableIds) {
      next[id] = nextState;
    }
    setIsBulkTransition(true);
    setOpenDirs(next);
  };

  const handleCopyFilePath = React.useCallback(
    async (path: string) => {
      await copyTextToClipboard(path);
      if (fileCopyTimerRef.current) clearTimeout(fileCopyTimerRef.current);
      setCopiedPath(path);
      showToast(`Copied ${path}`, "success", { key: "clipboard-copy" });
      fileCopyTimerRef.current = setTimeout(() => {
        setCopiedPath(null);
      }, 1500);
    },
    [showToast]
  );

  const handleCopy = async () => {
    await copyTextToClipboard(rawTree);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setCopied(true);
    showToast("Copied folder tree", "success", { key: "clipboard-copy" });
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  return (
    <div className={cn("code-panel ft-panel", className)}>
      <div className="code-header">
        <span className="code-title-label">{title}</span>
        <div className="code-header-right">
          {expandableIds.length > 0 && (
            <>
              <span className="code-meta-count tabular-nums ft-meta-open">
                <MorphNumber value={openCount} numericValue={openCount} />/{expandableIds.length}{" "}
                open
              </span>
              <button
                type="button"
                className={cn("btn btn-sm ft-toggle-all", allExpanded && "is-expanded")}
                onClick={handleToggleAll}
                aria-label={allExpanded ? "Collapse all folders" : "Expand all folders"}
              >
                <span className="ft-swap-stage">
                  <span className={cn("ft-swap-item", allExpanded && "is-hidden")}>
                    <AddIcon className="hi-xs" />
                    <span>Expand all</span>
                  </span>
                  <span className={cn("ft-swap-item", !allExpanded && "is-hidden")}>
                    <RemoveIcon className="hi-xs" />
                    <span>Collapse all</span>
                  </span>
                </span>
              </button>
            </>
          )}
          <button
            type="button"
            className={cn("btn btn-sm copy-active-btn ft-copy-btn", copied && "btn-copied")}
            onClick={handleCopy}
          >
            <span className="ft-swap-stage">
              <span className={cn("ft-swap-item", copied && "is-hidden")}>
                <CopyIcon className="hi-sm" />
                <span>{copyLabel}</span>
              </span>
              <span className={cn("ft-swap-item", !copied && "is-hidden")}>
                <TickIcon className="hi-sm" />
                <span>Copied</span>
              </span>
            </span>
          </button>
        </div>
      </div>

      <div className="ft-body" role="tree" aria-label={title}>
        <div className="ft-root-row">
          <FolderOpenGlyph className="hi-sm ft-icon ft-icon-dir is-open" />
          <span className="ft-name ft-root-name">{root.name}</span>
          {root.comment && <span className="ft-comment">{root.comment}</span>}
        </div>
        <TreeBranch
          nodes={root.children}
          rootName={root.name}
          depth={1}
          isBulkTransition={isBulkTransition}
          openDirs={openDirs}
          copiedPath={copiedPath}
          onToggleDir={handleToggleDir}
          onCopyFilePath={handleCopyFilePath}
        />
      </div>
    </div>
  );
}
