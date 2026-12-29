"use client";

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowRightIcon,
  CopyIcon,
  DatabaseGlyph,
  FileCodeGlyph,
  FileGlyph,
  FolderIcon,
  FolderOpenGlyph,
  TickIcon,
} from "@/components/ui/Icons";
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
  openDirs: Record<string, boolean>;
  onToggleDir: (id: string) => void;
}

function TreeBranch({ nodes, openDirs, onToggleDir }: TreeBranchProps) {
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
                className="ft-row ft-dir-row"
                aria-expanded={isOpen}
                onClick={() => onToggleDir(node.id)}
              >
                <span className="ft-main">
                  <ArrowRightIcon className={cn("hi-xs ft-chevron", isOpen && "is-open")} />
                  {isOpen ? (
                    <FolderOpenGlyph className="hi-sm ft-icon ft-icon-dir is-open" />
                  ) : (
                    <FolderIcon className="hi-sm ft-icon ft-icon-dir" />
                  )}
                  <span className="ft-name">{node.name}</span>
                  {!isOpen && (
                    <span className="ft-count tabular-nums">{node.children.length}</span>
                  )}
                </span>
                {node.comment && <span className="ft-comment">{node.comment}</span>}
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <m.div
                    key={`${node.id}-children`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: TREE_EASE }}
                    style={{ overflow: "hidden" }}
                  >
                    <TreeBranch
                      nodes={node.children}
                      openDirs={openDirs}
                      onToggleDir={onToggleDir}
                    />
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          );
        }

        return (
          <div key={node.id} className="ft-node" role="treeitem" aria-selected={false}>
            <div className="ft-row ft-file-row">
              <span className="ft-main">
                <span className="ft-chevron-spacer" aria-hidden="true" />
                {renderFileIcon(node.name)}
                <span className="ft-name">{node.name}</span>
              </span>
              {node.comment && <span className="ft-comment">{node.comment}</span>}
            </div>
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

  const [openDirs, setOpenDirs] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const id of collectExpandableIds(parseFolderTree(rawTree))) {
      initial[id] = true;
    }
    return initial;
  });

  const [copied, setCopied] = React.useState(false);
  const [morphing, setMorphing] = React.useState(false);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const allExpanded =
    expandableIds.length > 0 && expandableIds.every((id) => Boolean(openDirs[id]));

  const handleToggleDir = React.useCallback((id: string) => {
    setOpenDirs((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleToggleAll = () => {
    const nextState = !allExpanded;
    const next: Record<string, boolean> = {};
    for (const id of expandableIds) {
      next[id] = nextState;
    }
    setOpenDirs(next);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawTree);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = rawTree;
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

    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setMorphing(true);
    setTimeout(() => {
      setCopied(true);
      setMorphing(false);
    }, 90);
    showToast("Copied folder tree", "success", { key: "clipboard-copy" });

    copyTimerRef.current = setTimeout(() => {
      setMorphing(true);
      setTimeout(() => {
        setCopied(false);
        setMorphing(false);
      }, 90);
    }, 1800);
  };

  return (
    <div className={cn("code-panel ft-panel", className)}>
      <div className="code-header">
        <span className="code-title-label">{title}</span>
        <div className="code-header-right">
          {expandableIds.length > 0 && (
            <button
              type="button"
              className="btn btn-sm btn-ghost ft-toggle-all"
              onClick={handleToggleAll}
            >
              {allExpanded ? "Collapse all" : "Expand all"}
            </button>
          )}
          <button
            type="button"
            className={cn("btn btn-sm copy-active-btn", copied && "btn-copied")}
            onClick={handleCopy}
          >
            <span className={cn("inline-flex items-center gap-1.5", morphing && "is-blur-morph")}>
              {copied ? <TickIcon className="hi-sm" /> : <CopyIcon className="hi-sm" />}
              <span>{copied ? "Copied" : copyLabel}</span>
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
          openDirs={openDirs}
          onToggleDir={handleToggleDir}
        />
      </div>
    </div>
  );
}
