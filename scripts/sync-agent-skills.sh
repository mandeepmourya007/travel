#!/usr/bin/env bash
# Synchronize the portable project skills into Claude's discovery directory.
# .agents/skills is canonical; .claude/skills is an adapted Claude-facing copy.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE_ROOT="$ROOT/.agents/skills"
TARGET_ROOT="$ROOT/.claude/skills"

for source_dir in "$SOURCE_ROOT"/*; do
  [[ -d "$source_dir" ]] || continue
  name="$(basename "$source_dir")"
  target_dir="$TARGET_ROOT/$name"

  mkdir -p "$target_dir"
  rsync -a --delete "$source_dir/" "$target_dir/"

  while IFS= read -r -d '' file; do
    tmp="$file.tmp"
    sed \
      -e 's/apps\/api\/AGENTS\.md/apps\/api\/CLAUDE.md/g' \
      -e 's/apps\/web\/AGENTS\.md/apps\/web\/CLAUDE.md/g' \
      -e 's/root `AGENTS\.md`/root `CLAUDE.md`/g' \
      -e 's/root AGENTS\.md/root CLAUDE.md/g' \
      -e 's/~\/\.Codex\.json/~\/\.claude.json/g' \
      "$file" > "$tmp"
    mv "$tmp" "$file"
  done < <(find "$target_dir" -type f -name '*.md' -print0)
done

echo "Synchronized shared skills from .agents/skills to .claude/skills"
